import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../environments/environment';
import { Transaction, TransactionService } from '../services/transaction.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-detail-transaksi',
  templateUrl: './detail-transaksi.page.html',
  styleUrls: ['./detail-transaksi.page.scss'],
})
export class DetailTransaksiPage implements OnInit {
  transaction: Transaction | undefined;
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.errorMessage = 'ID transaksi tidak valid.';
      return;
    }
    this.loadDetail(id);
  }

  loadDetail(id: number) {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.transactionService.getTransactionDetail(id).subscribe({
      next: (data) => {
        this.transaction = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Gagal mengambil detail transaksi:', err);
        this.loading = false;
        this.errorMessage = 'Gagal memuat detail transaksi dari server.';
        this.cdr.markForCheck();
      },
    });
  }

  // Ganti ke gambar bawaan jika gambar gagal dimuat
  onImageError(event: any) {
    event.target.src = 'assets/shapes.svg';
  }

  resolveImage(url: string): string {
    if (!url) {
      return 'assets/shapes.svg';
    }
    if (
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('data:') ||
      url.startsWith('assets/')
    ) {
      return url;
    }
    return environment.apiUrl + url;
  }
}