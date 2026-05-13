import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mutuelles } from './mutuelles';

describe('Mutuelles', () => {
  let component: Mutuelles;
  let fixture: ComponentFixture<Mutuelles>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Mutuelles]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Mutuelles);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
