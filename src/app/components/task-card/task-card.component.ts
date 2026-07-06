import { Component, Input } from '@angular/core';
import { Task } from '../../models/task.model';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.scss'
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;

  get statusClass(): string {
    return 'status--' + this.task.status.toLowerCase().replace(' ', '-');
  }

  get priorityClass(): string {
    return 'priority--' + this.task.priority.toLowerCase();
  }
}
