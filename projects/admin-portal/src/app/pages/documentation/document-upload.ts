import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DocumentService } from '../../services/document.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from 'ui-kit';

@Component({
    selector: 'app-document-upload',
    templateUrl: './document-upload.html',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink]
})
export class DocumentUploadComponent implements OnInit {
    uploadForm: FormGroup;
    uploading = signal(false);
    success = signal(false);
    error = signal('');
    
    selectedFile = signal<File | null>(null);
    selectedFileName = signal('');
    filePreview = signal('');
    
    currentUser: any = null;

    // Extensions autorisÃ©es selon la documentation
    private readonly ALLOWED_EXTENSIONS = ['pdf'];
    private readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

    private fb = inject(FormBuilder);
    private documentService = inject(DocumentService);
    private authService = inject(AuthService);
    private router = inject(Router);
    private cdr = inject(ChangeDetectorRef);
    private notificationService = inject(NotificationService);

    constructor() {
        this.uploadForm = this.fb.group({
            titre: ['', Validators.required],
            description: [''],
            file: [null, Validators.required]
        });
    }

    ngOnInit() {
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
        });
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (!input.files || input.files.length === 0) {
            return;
        }

        const file = input.files[0];
        this.error.set('');

        // VÃ©rifier l'extension
        const extension = file.name.split('.').pop()?.toLowerCase();
        if (!extension || !this.ALLOWED_EXTENSIONS.includes(extension)) {
            this.error.set(`Extension de fichier non autorisÃ©e. Extensions autorisÃ©es : ${this.ALLOWED_EXTENSIONS.join(', ')}`);
            this.notificationService.error(this.error());
            input.value = '';
            return;
        }

        // VÃ©rifier la taille
        if (file.size > this.MAX_FILE_SIZE) {
            this.error.set('Le fichier est trop volumineux. Taille maximale : 10 MB');
            this.notificationService.error(this.error());
            input.value = '';
            return;
        }

        this.selectedFile.set(file);
        this.selectedFileName.set(file.name);
        this.uploadForm.patchValue({ file: file });

        // PrÃ©visualisation pour les images
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.filePreview.set(e.target?.result as string);
                this.cdr.detectChanges();
            };
            reader.readAsDataURL(file);
        } else {
            this.filePreview.set('');
        }

        this.cdr.detectChanges();
    }

    removeFile() {
        this.selectedFile.set(null);
        this.selectedFileName.set('');
        this.filePreview.set('');
        this.uploadForm.patchValue({ file: null });
        this.error.set('');
        
        // Reset input file
        const fileInput = document.getElementById('file') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    }

    onSubmit() {
        if (this.uploadForm.invalid || !this.selectedFile() || !this.currentUser?.id) {
            this.uploadForm.markAllAsTouched();
            return;
        }

        this.uploading.set(true);
        this.error.set('');

        const formValue = this.uploadForm.value;
        const file = this.selectedFile()!;

        this.documentService.uploadDocument(
            formValue.titre,
            formValue.description,
            file
        ).subscribe({
            next: (response) => {
                this.notificationService.success('Document uploadÃ© avec succÃ¨s');
                this.uploading.set(false);
                this.success.set(true);
                this.cdr.detectChanges();
                
                // Rediriger aprÃ¨s 2 secondes
                setTimeout(() => {
                    this.router.navigate(['/documentation']);
                }, 2000);
            },
            error: (err) => {
                const errorMsg = err.error?.message || 'Erreur lors de l\'upload du document';
                this.error.set(errorMsg);
                this.notificationService.error(errorMsg);
                this.uploading.set(false);
                this.cdr.detectChanges();
            }
        });
    }

    cancel() {
        this.router.navigate(['/documentation']);
    }

    getFileIcon(fileName: string): string {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf':
                return 'file-text';
            case 'doc':
            case 'docx':
                return 'file-text';
            case 'xls':
            case 'xlsx':
                return 'file-spreadsheet';
            case 'jpg':
            case 'jpeg':
            case 'png':
                return 'image';
            case 'txt':
                return 'file-text';
            default:
                return 'file';
        }
    }

    formatFileSize(bytes: number): string {
        return this.documentService.formatFileSize(bytes);
    }

    get f() {
        return this.uploadForm.controls;
    }
}

