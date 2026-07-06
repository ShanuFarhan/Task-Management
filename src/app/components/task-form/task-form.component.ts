import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss'
})
export class TaskFormComponent {
  @Output() readonly taskAdded = new EventEmitter<Omit<Task, 'id'>>();

  readonly statusOptions: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
  readonly priorityOptions: TaskPriority[] = ['Low', 'Medium', 'High'];
  readonly minDate = new Date().toISOString().slice(0, 10);

  private readonly fb = new FormBuilder().nonNullable;

  readonly form = this.fb.group({
    title: this.fb.control('', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]),
    status: this.fb.control<TaskStatus>('Pending', Validators.required),
    priority: this.fb.control<TaskPriority>('Medium', Validators.required),
    assignee: this.fb.control('', [Validators.required, Validators.minLength(2)]),
    dueDate: this.fb.control('', Validators.required)
  });

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.taskAdded.emit(this.form.getRawValue());
    this.form.reset({
      title: '',
      status: 'Pending',
      priority: 'Medium',
      assignee: '',
      dueDate: ''
    });
  }
}
