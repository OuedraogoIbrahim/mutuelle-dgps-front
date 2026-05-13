import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DocumentPublicService, DocumentPublicDTO } from '@mutuelle/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-reglementations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reglementations.html',
  styleUrl: './reglementations.css',
})
export class Reglementations implements OnInit, OnDestroy {
  private documentService = inject(DocumentPublicService);
  private sanitizer = inject(DomSanitizer);
  
  searchTerm = '';
  private searchSubject = new Subject<string>();
  
  documents: DocumentPublicDTO[] = [];
  isLoading = false;
  
  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;
  
  // Visualisation de document
  selectedDocument: DocumentPublicDTO | null = null;
  pdfUrl: SafeResourceUrl | null = null;
  showViewer = false;

  ngOnInit() {
    this.loadDocuments();
    
    // Debounce search input
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage = 0;
      this.loadDocuments();
    });
  }

  ngOnDestroy() {
    this.cleanupPdfUrl();
    this.searchSubject.complete();
  }

  loadDocuments() {
    this.isLoading = true;
    const sort = 'dateCreation,desc';
    
    this.documentService.getDocuments(
      this.currentPage,
      this.pageSize,
      this.searchTerm.trim() || undefined,
      sort
    ).subscribe({
      next: (response) => {
        this.documents = response.content;
        this.totalElements = response.totalElements;
        this.totalPages = response.totalPages;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
      }
    });
  }

  onSearchChange() {
    this.searchSubject.next(this.searchTerm);
  }

  clearSearch() {
    this.searchTerm = '';
    this.searchSubject.next('');
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.loadDocuments();
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadDocuments();
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadDocuments();
    }
  }

  getFileType(doc: DocumentPublicDTO): string {
    return this.documentService.getFileExtension(doc.typeFichier);
  }

  getFileSize(doc: DocumentPublicDTO): string {
    return this.documentService.formatFileSize(doc.tailleFichier);
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  }

  viewDocument(doc: DocumentPublicDTO) {
    this.selectedDocument = doc;
    
    // Pour les PDF, charger en tant que blob pour affichage dans iframe
    if (doc.typeFichier === 'application/pdf') {
      this.documentService.viewDocumentBlob(doc.id).subscribe({
        next: (blob) => {
          this.cleanupPdfUrl();
          const objectUrl = URL.createObjectURL(blob);
          this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
          this.showViewer = true;
        },
        error: (error) => {
        }
      });
    } else {
      // Pour les autres types, tÃ©lÃ©charger directement
      this.downloadDocument(doc);
    }
  }

  downloadDocument(doc: DocumentPublicDTO) {
    const url = this.documentService.getDownloadUrl(doc.id);
    window.open(url, '_blank');
  }

  closeViewer() {
    this.showViewer = false;
    this.selectedDocument = null;
    this.cleanupPdfUrl();
  }

  openInNewTab() {
    if (this.selectedDocument) {
      const url = this.documentService.getViewUrl(this.selectedDocument.id);
      window.open(url, '_blank');
    }
  }

  private cleanupPdfUrl() {
    if (this.pdfUrl) {
      const url = this.sanitizer.sanitize(4, this.pdfUrl); // 4 = RESOURCE_URL
      if (url) {
        URL.revokeObjectURL(url);
      }
      this.pdfUrl = null;
    }
  }
}

