import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { Transaction, TransactionService } from '../services/transaction.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
})
export class TransaksiPage {
  transactions: Transaction[] = [];
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  ionViewWillEnter() {
    this.loadTransactions();
  }

  loadTransactions() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.transactionService.getTransactions().subscribe({
      next: (data) => {
        this.transactions = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Gagal memuat transaksi:', err);
        this.loading = false;
        this.errorMessage =
          'Gagal mengambil riwayat transaksi dari server. Periksa koneksi internet Anda.';
        this.cdr.markForCheck();
      },
    });
  }
}