import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Reglementations } from './reglementations';

describe('Reglementations', () => {
  let component: Reglementations;
  let fixture: ComponentFixture<Reglementations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reglementations]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Reglementations);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
