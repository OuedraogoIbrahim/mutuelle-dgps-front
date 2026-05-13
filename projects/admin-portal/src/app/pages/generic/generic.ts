import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-generic',
    standalone: true,
    template: `
    <div class="intro-y flex items-center mt-8">
      <h2 class="text-lg font-medium mr-auto">{{ title }}</h2>
    </div>
    <div class="grid grid-cols-12 gap-6 mt-5">
      <div class="intro-y col-span-12 lg:col-span-12">
        <div class="box p-5 text-center">
          <div class="text-slate-500 mt-2">Page en cours de construction</div>
        </div>
      </div>
    </div>
  `
})
export class GenericComponent implements OnInit {
    title: string = '';

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.data.subscribe(data => {
            this.title = data['title'] || 'Page';
        });
    }
}
