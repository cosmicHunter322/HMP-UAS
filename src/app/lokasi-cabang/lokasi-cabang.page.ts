import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import * as L from 'leaflet';
import { Branch, BranchService } from '../services/branch.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-lokasi-cabang',
  templateUrl: './lokasi-cabang.page.html',
  styleUrls: ['./lokasi-cabang.page.scss'],
})
export class LokasiCabangPage implements OnInit, OnDestroy {
  branches: Branch[] = [];
  selectedBranch: Branch | null = null;
  loading: boolean = false;
  cacheNotice: string = '';

  lat: number = -7.2975;
  lon: number = 112.7544;
  userLat: number | null = null;
  userLon: number | null = null;

  map: L.Map | undefined;
  private branchMarkers: { [id: number]: L.Marker } = {};
  private userMarker: L.Marker | undefined;

  constructor(
    private branchService: BranchService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.loadBranches();
  }

  ionViewDidEnter() {
    setTimeout(() => {
      this.map?.invalidateSize();
    }, 300);
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }

  loadBranches() {
    this.loading = true;
    this.cdr.markForCheck();

    this.branchService.getBranches().subscribe({
      next: (data) => {
        if (data.length > 0) {
          this.branchService.saveCache(data);
        }
        this.cacheNotice = '';
        this.showBranches(data);
      },
      error: (err) => {
        console.error('Gagal memuat cabang:', err);
        this.cacheNotice =
          'Server tidak terjangkau: Menampilkan data cabang yang tersimpan di perangkat.';
        this.showBranches(this.branchService.getCache());
      },
    });
  }

  showBranches(data: Branch[]) {
    this.branches = data;
    if (data.length > 0 && !this.selectedBranch) {
      this.selectedBranch = data[0];
    }
    this.loading = false;
    this.cdr.markForCheck();

    setTimeout(() => {
      this.initializeMap();
    }, 100);
  }

  initializeMap() {
    if (this.map) {
      this.map.remove();
    }

    const centerLat = this.branches.length > 0 ? this.branches[0].latitude : this.lat;
    const centerLon = this.branches.length > 0 ? this.branches[0].longitude : this.lon;

    this.map = L.map('map').setView([centerLat, centerLon], 12);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }
    );
    googleStreets.addTo(this.map);

    const branchIcon = L.icon({
      iconUrl: 'assets/icon/marker-branch.png',
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -34],
    });

    this.branchMarkers = {};
    this.branches.forEach((branch) => {
      const marker = L.marker([branch.latitude, branch.longitude], {
        icon: branchIcon,
      }).addTo(this.map!);

      marker.bindPopup(
        `<b>${branch.name}</b><br>` +
        `📍 ${branch.address}<br>` +
        `🕒 Jam Operasional: ${branch.open_hours}<br>` +
        `📞 ${branch.phone}`
      );

      marker.on('click', () => {
        this.selectedBranch = branch;
        this.cdr.markForCheck();
      });

      this.branchMarkers[branch.id] = marker;
    });

    this.getUserLocation();
  }

  focusBranch(branch: Branch) {
    this.selectedBranch = branch;
    if (this.map) {
      this.map.flyTo([branch.latitude, branch.longitude], 15);
      const marker = this.branchMarkers[branch.id];
      if (marker) {
        marker.openPopup();
      }
    }
    this.cdr.markForCheck();
  }

  getUserLocation() {
    if (!navigator.geolocation) {
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.userLat = position.coords.latitude;
        this.userLon = position.coords.longitude;

        if (this.map) {
          const userIcon = L.icon({
            iconUrl: 'assets/icon/marker-user.png',
            iconSize: [34, 34],
            iconAnchor: [17, 34],
            popupAnchor: [0, -30],
          });

          if (this.userMarker) {
            this.userMarker.setLatLng([this.userLat, this.userLon]);
          } else {
            this.userMarker = L.marker([this.userLat, this.userLon], {
              icon: userIcon,
            })
              .addTo(this.map)
              .bindPopup('<b>Lokasi Anda Saat Ini</b>');
          }
        }
        this.cdr.markForCheck();
      },
      (error) => {
        console.warn('Geolocation tidak tersedia atau ditolak:', error);
      }
    );
  }
}