import { Component, Input } from '@angular/core';
import { IconComponent } from '../../shared/icon/icon.component';

export type StatTone = 'neutral' | 'pending' | 'progress' | 'completed';

@Component({
  selector: 'app-stat-tile',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './stat-tile.component.html',
  styleUrl: './stat-tile.component.scss'
})
export class StatTileComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value = 0;
  @Input() tone: StatTone = 'neutral';
}
