import { Component, forwardRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule
  ],
  template: `
    <div class="image-upload-container">
      <mat-tab-group (selectedIndexChange)="onTabChange($event)">
        <!-- Tab 1: Drag & Drop / Upload -->
        <mat-tab label="Upload">
          <div class="upload-area"
               [class.drag-over]="isDragging()"
               (dragover)="onDragOver($event)"
               (dragleave)="onDragLeave($event)"
               (drop)="onDrop($event)"
               (click)="fileInput.click()">

            @if (previewUrl()) {
              <div class="preview-container">
                <img [src]="previewUrl()" alt="Preview" class="image-preview">
                <button mat-icon-button class="remove-btn" (click)="removeImage($event)">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            } @else {
              <div class="upload-placeholder">
                <mat-icon class="upload-icon">cloud_upload</mat-icon>
                <p class="upload-text">Drag & drop an image here</p>
                <p class="upload-subtext">or click to browse</p>
                <p class="upload-info">Supports: JPG, PNG, GIF, WebP (Max 5MB)</p>
              </div>
            }

            <input #fileInput
                   type="file"
                   accept="image/*"
                   (change)="onFileSelected($event)"
                   style="display: none;">
          </div>
        </mat-tab>

        <!-- Tab 2: URL -->
        <mat-tab label="URL">
          <div class="url-input-container">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Image URL</mat-label>
              <input matInput
                     [(ngModel)]="imageUrl"
                     (ngModelChange)="onUrlChange($event)"
                     placeholder="https://example.com/image.jpg">
              <mat-icon matPrefix>link</mat-icon>
            </mat-form-field>

            @if (previewUrl()) {
              <div class="url-preview">
                <img [src]="previewUrl()" alt="URL Preview" class="image-preview">
                <button mat-icon-button class="remove-btn" (click)="removeImage($event)">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            }
          </div>
        </mat-tab>

        <!-- Tab 3: Paste -->
        <mat-tab label="Paste">
          <div class="paste-area"
               (paste)="onPaste($event)"
               tabindex="0"
               (click)="focusPasteArea($event)">

            @if (previewUrl()) {
              <div class="preview-container">
                <img [src]="previewUrl()" alt="Pasted Preview" class="image-preview">
                <button mat-icon-button class="remove-btn" (click)="removeImage($event)">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            } @else {
              <div class="paste-placeholder">
                <mat-icon class="paste-icon">content_paste</mat-icon>
                <p class="paste-text">Click here and paste an image</p>
                <p class="paste-subtext">Press Ctrl+V (Cmd+V on Mac)</p>
              </div>
            }
          </div>
        </mat-tab>
      </mat-tab-group>

      @if (error()) {
        <div class="error-message">
          <mat-icon>error</mat-icon>
          <span>{{ error() }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .image-upload-container {
      width: 100%;
      margin: 16px 0;
    }

    .upload-area,
    .paste-area {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 32px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      min-height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #fafafa;
      margin-top: 16px;
    }

    .upload-area:hover,
    .paste-area:hover {
      border-color: #667eea;
      background: #f0f4ff;
    }

    .upload-area.drag-over {
      border-color: #667eea;
      background: #e8eeff;
      transform: scale(1.02);
    }

    .upload-placeholder,
    .paste-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .upload-icon,
    .paste-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #667eea;
    }

    .upload-text,
    .paste-text {
      font-size: 18px;
      font-weight: 500;
      color: #333;
      margin: 0;
    }

    .upload-subtext,
    .paste-subtext {
      font-size: 14px;
      color: #666;
      margin: 0;
    }

    .upload-info {
      font-size: 12px;
      color: #999;
      margin: 8px 0 0 0;
    }

    .url-input-container {
      padding: 16px;
    }

    .full-width {
      width: 100%;
    }

    .preview-container,
    .url-preview {
      position: relative;
      display: inline-block;
      max-width: 100%;
    }

    .image-preview {
      max-width: 100%;
      max-height: 300px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      object-fit: contain;
    }

    .remove-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      background: rgba(244, 67, 54, 0.9);
      color: white;
    }

    .remove-btn:hover {
      background: rgba(244, 67, 54, 1);
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #f44336;
      background: #ffebee;
      padding: 12px;
      border-radius: 4px;
      margin-top: 16px;
      font-size: 14px;
    }

    .error-message mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    ::ng-deep .mat-mdc-tab-labels {
      justify-content: center;
    }

    ::ng-deep .mat-mdc-tab {
      min-width: 120px;
    }
  `],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ImageUploadComponent),
      multi: true
    }
  ]
})
export class ImageUploadComponent implements ControlValueAccessor {
  previewUrl = signal<string | null>(null);
  isDragging = signal(false);
  error = signal<string | null>(null);
  imageUrl = '';

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  private readonly MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  private readonly ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

  // ControlValueAccessor implementation
  writeValue(value: string): void {
    if (value) {
      this.previewUrl.set(value);
      this.imageUrl = value;
    } else {
      this.previewUrl.set(null);
      this.imageUrl = '';
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  // Drag & Drop handlers
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  // File input handler
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  // URL handler
  onUrlChange(url: string): void {
    this.error.set(null);
    if (url && this.isValidUrl(url)) {
      this.previewUrl.set(url);
      this.onChange(url);
      this.onTouched();
    } else if (!url) {
      this.previewUrl.set(null);
      this.onChange('');
    } else {
      this.error.set('Please enter a valid image URL');
    }
  }

  // Paste handler
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const items = event.clipboardData?.items;

    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      // Handle pasted image
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          this.handleFile(file);
          return;
        }
      }

      // Handle pasted URL
      if (item.type === 'text/plain') {
        item.getAsString((url) => {
          if (this.isValidUrl(url) && this.isImageUrl(url)) {
            this.imageUrl = url;
            this.onUrlChange(url);
          }
        });
      }
    }
  }

  focusPasteArea(event: Event): void {
    (event.target as HTMLElement).focus();
  }

  onTabChange(index: number): void {
    this.error.set(null);
  }

  // File processing
  private handleFile(file: File): void {
    this.error.set(null);

    // Validate file type
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.error.set('Invalid file type. Please use JPG, PNG, GIF, or WebP');
      return;
    }

    // Validate file size
    if (file.size > this.MAX_FILE_SIZE) {
      this.error.set('File too large. Maximum size is 5MB');
      return;
    }

    // Read and convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      this.previewUrl.set(base64);
      this.onChange(base64);
      this.onTouched();
    };
    reader.onerror = () => {
      this.error.set('Error reading file. Please try again');
    };
    reader.readAsDataURL(file);
  }

  // Remove image
  removeImage(event: Event): void {
    event.stopPropagation();
    this.previewUrl.set(null);
    this.imageUrl = '';
    this.error.set(null);
    this.onChange('');
    this.onTouched();
  }

  // Validation helpers
  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private isImageUrl(url: string): boolean {
    return /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(url);
  }
}
