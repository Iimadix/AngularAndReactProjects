import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import Quill from 'quill';
import { ApiService } from '../../services/api.service';

const SizeStyle: any = Quill.import('attributors/style/size');
SizeStyle.whitelist = [
  '10px', '12px', '14px', '16px', '18px', '20px',
  '22px', '24px', '26px', '28px', '30px', '32px',
];
Quill.register(SizeStyle, true);

@Component({
  selector: 'app-quill-editor',
  standalone: false,
  template: `<div #wrapper></div>`,
})
export class QuillEditorComponent implements AfterViewInit, OnDestroy {
  @ViewChild('wrapper', { static: true }) wrapperRef!: ElementRef<HTMLDivElement>;
  @Input() initialHtml = '';
  @Output() contentChange = new EventEmitter<{ html: string; text: string }>();

  private quill?: Quill;

  constructor(private api: ApiService) { }

  ngAfterViewInit(): void {
    const wrapper = this.wrapperRef.nativeElement;
    wrapper.innerHTML = '';

    const toolbarEl = document.createElement('div');
    toolbarEl.innerHTML = `
      <span class="ql-formats">
        <button type="button" class="ql-bold" title="Жирный"></button>
        <button type="button" class="ql-italic" title="Курсив"></button>
        <button type="button" class="ql-underline" title="Подчеркнутый"></button>
        <button type="button" class="ql-strike" title="Зачеркнутый"></button>
      </span>
      <span class="ql-formats">
        <button type="button" class="ql-list" value="bullet" title="Обычный список"></button>
        <button type="button" class="ql-list" value="check" title="Список с чекбоксами"></button>
      </span>
      <span class="ql-formats">
        <button type="button" class="ql-image" title="Вставить картинку в текст"></button>
      </span>
      <span class="ql-formats">
        <button type="button" data-font-step="-2" class="btn p-0 me-1" style="width:28px;height:24px;" title="Уменьшить шрифт">
          <small>A-</small>
        </button>
        <button type="button" data-font-step="2" class="btn p-0" style="width:28px;height:24px;" title="Увеличить шрифт">
          <b style="font-size:14px;">A+</b>
        </button>
      </span>
    `;

    const editorEl = document.createElement('div');
    editorEl.style.height = '200px';
    editorEl.style.fontSize = '16px';

    wrapper.appendChild(toolbarEl);
    wrapper.appendChild(editorEl);

    const selectLocalImage = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.click();

      input.onchange = () => {
        const file = input.files?.[0];
        if (!file || !this.quill) return;

        this.api.uploadImage(file).subscribe({
          next: (res) => {
            if (!this.quill) return;
            const range = this.quill.getSelection(true);
            this.quill.insertEmbed(range.index, 'image', res.url);
            this.quill.setSelection(range.index + 1);
          },
          error: () => alert('Не удалось загрузить изображение в текст.'),
        });
      };
    };

    this.quill = new Quill(editorEl, {
      modules: {
        toolbar: {
          container: toolbarEl,
          handlers: {
            image: selectLocalImage,
          },
        },
      },
      theme: 'snow',
    });

    if (this.initialHtml) {
      this.quill.root.innerHTML = this.initialHtml;
    }

    const changeFontSize = (step: number) => {
      if (!this.quill) return;
      const range = this.quill.getSelection();
      const index = range ? range.index : 0;
      const length = range ? range.length : this.quill.getLength();
      const currentFormat = this.quill.getFormat(index, length);
      let currentSize = currentFormat['size'] as string | undefined;

      if (!currentSize) {
        currentSize = window.getComputedStyle(editorEl).fontSize;
      }

      let newSize = parseInt(currentSize, 10) + step;
      if (newSize < 10) newSize = 10;
      if (newSize > 32) newSize = 32;

      if (range && range.length > 0) {
        this.quill.format('size', `${newSize}px`);
      } else {
        this.quill.formatText(index, length, 'size', `${newSize}px`);
      }
    };

    toolbarEl.querySelectorAll('[data-font-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = parseInt(btn.getAttribute('data-font-step') || '0', 10);
        changeFontSize(step);
      });
    });

    this.quill.on('text-change', () => {
      if (!this.quill) return;
      this.contentChange.emit({
        html: this.quill.root.innerHTML,
        text: this.quill.getText(),
      });
    });

    this.contentChange.emit({
      html: this.quill.root.innerHTML,
      text: this.quill.getText(),
    });
  }

  ngOnDestroy(): void {
    this.wrapperRef.nativeElement.innerHTML = '';
  }
}
