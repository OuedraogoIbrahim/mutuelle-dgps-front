import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Accreditation } from './accreditation';

describe('Accreditation', () => {
  let component: Accreditation;
  let fixture: ComponentFixture<Accreditation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Accreditation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Accreditation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
