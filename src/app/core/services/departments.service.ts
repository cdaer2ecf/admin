import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { Department } from '../models/department';

@Injectable({ providedIn: 'root' })
export class DepartmentsService {
  private base = `${environment.apiBase}/departments`;
  constructor(private http: HttpClient) {}
  getAll(): Observable<Department[]> { return this.http.get<Department[]>(this.base); }
}
