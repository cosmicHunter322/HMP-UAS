import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Branch {
    id: number;
    name: string;
    address: string;
    open_hours: string;
    phone: string;
    latitude: number;
    longitude: number;
}

@Injectable({
    providedIn: 'root',
})
export class BranchService {
    private apiUrl = environment.apiUrl;
    private readonly CACHE_KEY = 'simobile_branches_cache';

    private defaultBranches: Branch[] = [
        {
            id: 1,
            name: 'Toko Makmur Jaya - Pusat (Kalirungkut)',
            address: 'Jl. Raya Kalirungkut No. 45, Surabaya',
            open_hours: '07.00 - 21.00 WIB',
            phone: '0812-3456-7890',
            latitude: -7.3204,
            longitude: 112.7681,
        },
        {
            id: 2,
            name: 'Toko Makmur Jaya - Cabang 1 (Ngagel)',
            address: 'Jl. Ngagel Jaya Selatan No. 88, Surabaya',
            open_hours: '08.00 - 22.00 WIB',
            phone: '0812-5555-1122',
            latitude: -7.2908,
            longitude: 112.7562,
        },
        {
            id: 3,
            name: 'Toko Makmur Jaya - Cabang 2 (Darmo)',
            address: 'Jl. Raya Darmo No. 112, Surabaya',
            open_hours: '07.30 - 21.30 WIB',
            phone: '0812-7777-3344',
            latitude: -7.2819,
            longitude: 112.7389,
        },
    ];

    constructor(private http: HttpClient) { }

    getBranches(): Observable<Branch[]> {
        return this.http.get<Branch[]>(this.apiUrl + 'branches.php').pipe(
            tap((branches) => {
                if (Array.isArray(branches) && branches.length > 0) {
                    localStorage.setItem(this.CACHE_KEY, JSON.stringify(branches));
                }
            }),
            catchError(() => {
                const raw = localStorage.getItem(this.CACHE_KEY);
                if (raw) {
                    try {
                        return of(JSON.parse(raw) as Branch[]);
                    } catch {
                        return of(this.defaultBranches);
                    }
                }
                return of(this.defaultBranches);
            })
        );
    }

    getDefaultBranchNames(): string[] {
        return this.defaultBranches.map((b) => b.name);
    }
}
