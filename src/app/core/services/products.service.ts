import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Product } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private base = `${environment.apiBase}/products`;
  constructor(private http: HttpClient) {}

  list(): Observable<Product[]> { return this.http.get<Product[]>(this.base); }
  get(id: string): Observable<Product> { return this.http.get<Product>(`${this.base}/${id}`); }
  create(p: Partial<Product>): Observable<Product> { return this.http.post<Product>(this.base, p); }
  update(id: string, p: Partial<Product>): Observable<void> { return this.http.put<void>(`${this.base}/${id}`, p); }
  softDelete(id: string): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }
}
