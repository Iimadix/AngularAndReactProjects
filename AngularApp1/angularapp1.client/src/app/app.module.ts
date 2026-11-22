import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CalendarSectionComponent } from './components/calendar-section/calendar-section.component';
import { NoteModalComponent } from './components/note-modal/note-modal.component';
import { NotesSectionComponent } from './components/notes-section/notes-section.component';
import { QuillEditorComponent } from './components/quill-editor/quill-editor.component';
import { TaskModalComponent } from './components/task-modal/task-modal.component';
import { TasksSectionComponent } from './components/tasks-section/tasks-section.component';

@NgModule({
  declarations: [
    AppComponent,
    QuillEditorComponent,
    NoteModalComponent,
    NotesSectionComponent,
    TaskModalComponent,
    TasksSectionComponent,
    CalendarSectionComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    AppRoutingModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule { }
