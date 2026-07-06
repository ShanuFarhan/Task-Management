import { HttpClient } from '@angular/common/http';
import { Component, Input, OnChanges } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Observable, shareReplay } from 'rxjs';

const iconCache = new Map<string, Observable<string>>();

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<span [style.width.px]="size" [style.height.px]="size" style="display:flex" [innerHTML]="svg"></span>`,
  styles: [':host { display: inline-flex; line-height: 0; }']
})
export class IconComponent implements OnChanges {
  @Input({ required: true }) name!: string;
  @Input() size = 20;

  svg: SafeHtml | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly sanitizer: DomSanitizer
  ) {}

  ngOnChanges(): void {
    this.getSvg(this.name).subscribe((raw) => {
      const sized = raw.replace('<svg', '<svg width="100%" height="100%" style="display:block"');
      this.svg = this.sanitizer.bypassSecurityTrustHtml(sized);
    });
  }

  private getSvg(name: string): Observable<string> {
    if (!iconCache.has(name)) {
      iconCache.set(name, this.http.get(`icons/${name}.svg`, { responseType: 'text' }).pipe(shareReplay(1)));
    }
    return iconCache.get(name)!;
  }
}
