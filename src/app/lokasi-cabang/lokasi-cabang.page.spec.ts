import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LokasiCabangPage } from './lokasi-cabang.page';

describe('LokasiCabangPage', () => {
  let component: LokasiCabangPage;
  let fixture: ComponentFixture<LokasiCabangPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(LokasiCabangPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
