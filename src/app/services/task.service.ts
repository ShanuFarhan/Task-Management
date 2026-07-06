import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Task, TaskPriority, TaskStatus } from '../models/task.model';

interface TodoApiItem {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
}

const API_URL = 'https://jsonplaceholder.typicode.com/todos';
const TASK_LIMIT = 20;
const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];
const ASSIGNEES = ['Alex Morgan', 'Jordan Lee', 'Sam Patel', 'Riley Chen', 'Taylor Brooks'];

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly tasksSubject = new BehaviorSubject<Task[]>([]);
  readonly tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  private nextId = 1;

  constructor(private readonly http: HttpClient) { }

  loadInitialTasks(): Observable<Task[]> {
    return this.http.get<TodoApiItem[]>(API_URL).pipe(
      map((items) => items.slice(0, TASK_LIMIT).map((item) => this.enrich(item))),
      map((tasks) => {
        this.nextId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
        this.tasksSubject.next(tasks);
        return tasks;
      })
    );
  }

  addTask(task: Omit<Task, 'id'>): void {
    const newTask: Task = { ...task, id: this.nextId++ };
    this.tasksSubject.next([newTask, ...this.tasksSubject.value]);
  }

  private enrich(item: TodoApiItem): Task {
    const status: TaskStatus = item.completed
      ? 'Completed'
      : item.id % 2 === 0
        ? 'In Progress'
        : 'Pending';

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (item.id % 30));

    return {
      id: item.id,
      title: item.title.charAt(0).toUpperCase() + item.title.slice(1),
      status,
      priority: PRIORITIES[item.id % PRIORITIES.length],
      assignee: ASSIGNEES[item.id % ASSIGNEES.length],
      dueDate: dueDate.toISOString().slice(0, 10),
    };
  }
}
