import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, combineLatest, map, of, startWith } from 'rxjs';
import { StatusFilter, Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { StatTileComponent } from '../stat-tile/stat-tile.component';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskFormComponent } from '../task-form/task-form.component';
import { IconComponent } from '../../shared/icon/icon.component';

interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
}

@Component({
  selector: 'app-task-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatTileComponent, TaskCardComponent, TaskFormComponent, IconComponent],
  templateUrl: './task-dashboard.component.html',
  styleUrl: './task-dashboard.component.scss'
})
export class TaskDashboardComponent implements OnInit {
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly statusControl = new FormControl<StatusFilter>('All', { nonNullable: true });
  readonly statusOptions: StatusFilter[] = ['All', 'Pending', 'In Progress', 'Completed'];

  private readonly taskService = inject(TaskService);

  loading = true;
  loadError = false;

  readonly stats$ = this.taskService.tasks$.pipe(
    map(
      (tasks): TaskStats => ({
        total: tasks.length,
        pending: tasks.filter((t) => t.status === 'Pending').length,
        inProgress: tasks.filter((t) => t.status === 'In Progress').length,
        completed: tasks.filter((t) => t.status === 'Completed').length
      })
    )
  );

  readonly filteredTasks$ = combineLatest([
    this.taskService.tasks$,
    this.searchControl.valueChanges.pipe(startWith('')),
    this.statusControl.valueChanges.pipe(startWith<StatusFilter>('All'))
  ]).pipe(map(([tasks, search, status]) => this.filterTasks(tasks, search, status)));

  ngOnInit(): void {
    this.taskService
      .loadInitialTasks()
      .pipe(
        catchError(() => {
          this.loadError = true;
          return of([] as Task[]);
        })
      )
      .subscribe(() => {
        this.loading = false;
      });
  }

  onTaskAdded(task: Omit<Task, 'id'>): void {
    this.taskService.addTask(task);
  }

  trackByTaskId(_index: number, task: Task): number {
    return task.id;
  }

  private filterTasks(tasks: Task[], search: string, status: StatusFilter): Task[] {
    const term = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch = !term || task.title.toLowerCase().includes(term);
      const matchesStatus = status === 'All' || task.status === status;
      return matchesSearch && matchesStatus;
    });
  }
}
