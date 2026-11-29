import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { TodoTask } from '../../models/app.models';

interface CalendarCell {
  day: number;
  isCurrentMonth: boolean;
  dateStr: string;
  isPast: boolean;
  isToday: boolean;
  tasks: TodoTask[];
}

const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-calendar-section',
  standalone: false,
  templateUrl: './calendar-section.component.html',
})
export class CalendarSectionComponent implements OnInit, OnChanges {
  @Input() tasks: TodoTask[] = [];
  @Output() saveTask = new EventEmitter<Partial<TodoTask>>();
  @Output() deleteTask = new EventEmitter<number>();
  @Output() toggleTask = new EventEmitter<number>();

  currentDate = new Date();
  todayStr = getTodayDateString();
  weeks: CalendarCell[][] = [];

  modalOpen = false;
  editingTask: TodoTask | null = null;
  initialDate: string | null = null;

  get monthTitle(): string {
    return `${MONTH_NAMES[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
  }

  ngOnInit(): void {
    this.buildCalendar();
  }

  ngOnChanges(): void {
    this.buildCalendar();
  }

  goToToday(): void {
    this.currentDate = new Date();
    this.buildCalendar();
  }

  changeMonth(direction: number): void {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + direction,
      1
    );
    this.buildCalendar();
  }

  buildCalendar(): void {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const rows: CalendarCell[][] = [];
    let dayCount = 1;
    let nextMonthDay = 1;

    for (let r = 0; r < 6; r++) {
      const row: CalendarCell[] = [];
      for (let c = 0; c < 7; c++) {
        const cellIndex = r * 7 + c;
        if (cellIndex < firstDayIndex) {
          row.push({
            day: daysInPrevMonth - firstDayIndex + cellIndex + 1,
            isCurrentMonth: false,
            dateStr: '',
            isPast: true,
            isToday: false,
            tasks: [],
          });
        } else if (dayCount <= daysInMonth) {
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayCount).padStart(2, '0')}`;
          row.push({
            day: dayCount,
            isCurrentMonth: true,
            dateStr,
            isPast: dateStr < this.todayStr,
            isToday: dateStr === this.todayStr,
            tasks: this.tasks.filter((t) => t.dueDate && t.dueDate.startsWith(dateStr)),
          });
          dayCount++;
        } else {
          row.push({
            day: nextMonthDay,
            isCurrentMonth: false,
            dateStr: '',
            isPast: false,
            isToday: false,
            tasks: [],
          });
          nextMonthDay++;
        }
      }
      rows.push(row);
    }
    this.weeks = rows;
  }

  openCreateForDay(cell: CalendarCell): void {
    if (!cell.isCurrentMonth) return;
    if (cell.isPast) {
      alert('Нельзя поставить задачу на прошедшую дату!');
      return;
    }
    this.editingTask = null;
    this.initialDate = cell.dateStr;
    this.modalOpen = true;
  }

  openCreateForToday(): void {
    this.editingTask = null;
    this.initialDate = this.todayStr;
    this.modalOpen = true;
  }

  openEditModal(task: TodoTask, event: Event): void {
    event.stopPropagation();
    this.editingTask = task;
    this.initialDate = null;
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
    this.editingTask = null;
    this.initialDate = null;
  }

  onSave(taskData: Partial<TodoTask>): void {
    this.saveTask.emit(taskData);
    this.closeModal();
  }

  onDelete(id: number): void {
    this.deleteTask.emit(id);
    this.closeModal();
  }
}
