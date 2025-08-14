import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { DepartmentsService } from '../../../core/services/departments.service';
import { ProductsService } from '../../../core/services/products.service';
import { Department } from '../../../core/models/department';
import { Product } from '../../../core/models/product';
import { SnackbarService } from '../../../shared/snackbar.service';
import { BreakpointObserver } from '@angular/cdk/layout';
@Component({
  selector: 'app-products-page',
  templateUrl: './products-page.component.html',
  styleUrls: ['./products-page.component.scss']
})
export class ProductsPageComponent implements OnInit {
  departments: Department[] = [];
  ds = new MatTableDataSource<Product>([]);
  displayedColumns = ['code','description','department','price','isActive','actions'];
  loading = false;
  editingId: string | null = null;
  showForm = false;
  isMobile = false;
  form = this.fb.nonNullable.group({
    code: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(50)]),
    description: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(255)]),
    departmentCode: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]),
    price: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    isActive: this.fb.nonNullable.control(true)
  });

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private fb: FormBuilder,
    private dept: DepartmentsService,
    private api: ProductsService,
    private bp: BreakpointObserver,
    private sb: SnackbarService
  ) {}

  ngOnInit(): void {
    this.loadDeps();
    this.loadData();
      this.bp.observe(['(max-width: 640px)']).subscribe(state => {
    this.isMobile = state.matches;
  });
  }

  loadDeps() {
    this.dept.getAll().subscribe({
      next: d => this.departments = d,
      error: _ => this.sb.err('Falha ao carregar departamentos')
    });
  }

  loadData() {
    this.loading = true;
    this.api.list().subscribe({
      next: items => {
        this.ds = new MatTableDataSource(items);
        if (this.paginator) this.ds.paginator = this.paginator;
        if (this.sort) this.ds.sort = this.sort;
      },
      error: _ => this.sb.err('Falha ao listar produtos'),
      complete: () => this.loading = false
    });
  }

  departmentDesc(code: string): string {
    return this.departments.find(d => d.code === code)?.description ?? code;
  }

  edit(row: Product) {
    this.showForm = true;
    this.editingId = row.id;
    this.form.setValue({
      code: row.code,
      description: row.description,
      departmentCode: row.departmentCode,
      price: row.price,
      isActive: row.isActive
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clear() {
    this.showForm = false;
    this.editingId = null;
    this.form.setValue({ code: '', description: '', departmentCode: '', price: 0, isActive: true });
  }

  startCreate() {
    this.editingId = null;
    this.form.setValue({ code: '', description: '', departmentCode: '', price: 0, isActive: true });
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  submit() {
    if (this.form.invalid) return;
    const payload: Partial<Product> = this.form.getRawValue();

    if (!this.editingId) {
      this.api.create(payload).subscribe({
        next: _ => { this.sb.ok('Produto criado'); this.clear(); this.loadData(); },
        error: err => this.handleErr(err)
      });
    } else {
      this.api.update(this.editingId, payload).subscribe({
        next: _ => { this.sb.ok('Produto atualizado'); this.clear(); this.loadData(); },
        error: err => this.handleErr(err)
      });
    }
  }

  remove(id: string) {
    if (!confirm('Confirma exclusão?')) return;
    this.api.softDelete(id).subscribe({
      next: _ => { this.sb.ok('Produto excluído'); this.loadData(); },
      error: _ => this.sb.err('Falha ao excluir')
    });
  }
applyFilter(ev: Event) {
  const val = (ev.target as HTMLInputElement).value || '';
  this.ds.filter = val.trim().toLowerCase();
  if (this.ds.paginator) this.ds.paginator.firstPage();
}

  private handleErr(err: any) {
    const msg = err?.error?.message || 'Erro ao salvar. Verifique os campos.';
    this.sb.err(msg);
  }
}
