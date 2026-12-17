import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormComment } from './form-comment';

describe('FormComment', () => {
  let component: FormComment;
  let fixture: ComponentFixture<FormComment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormComment],
    }).compileComponents();

    fixture = TestBed.createComponent(FormComment);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
