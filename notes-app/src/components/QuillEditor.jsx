import { useEffect, useRef } from 'react';
import Quill from 'quill';

const SizeStyle = Quill.import('attributors/style/size');
SizeStyle.whitelist = [
  '10px', '12px', '14px', '16px', '18px', '20px',
  '22px', '24px', '26px', '28px', '30px', '32px'
];
Quill.register(SizeStyle, true);

export default function QuillEditor({ initialHtml, onChange }) {
  const wrapperRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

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

    let quill;

    const selectLocalImage = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.click();

      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const range = quill.getSelection(true);
          quill.insertEmbed(range.index, 'image', reader.result);
          quill.setSelection(range.index + 1);
        };
        reader.readAsDataURL(file);
      };
    };

    quill = new Quill(editorEl, {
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

    if (initialHtml) {
      quill.root.innerHTML = initialHtml;
    }

    const changeFontSize = (step) => {
      const range = quill.getSelection();
      const index = range ? range.index : 0;
      const length = range ? range.length : quill.getLength();
      const currentFormat = quill.getFormat(index, length);
      let currentSize = currentFormat.size;

      if (!currentSize) {
        currentSize = window.getComputedStyle(editorEl).fontSize;
      }

      let newSize = parseInt(currentSize, 10) + step;
      if (newSize < 10) newSize = 10;
      if (newSize > 32) newSize = 32;

      if (range && range.length > 0) {
        quill.format('size', `${newSize}px`);
      } else {
        quill.formatText(index, length, 'size', `${newSize}px`);
      }
    };

    toolbarEl.querySelectorAll('[data-font-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = parseInt(btn.getAttribute('data-font-step'), 10);
        changeFontSize(step);
      });
    });

    quill.on('text-change', () => {
      onChangeRef.current?.(quill.root.innerHTML, quill.getText());
    });

    onChangeRef.current?.(quill.root.innerHTML, quill.getText());

    return () => {
      wrapper.innerHTML = '';
    };
  }, [initialHtml]);

  return <div ref={wrapperRef} />;
}