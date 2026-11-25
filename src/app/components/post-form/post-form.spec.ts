import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostForm } from './post-form';

describe('FormPost', () => {
  let component: PostForm;
  let fixture: ComponentFixture<PostForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostForm],
    }).compileComponents();

    fixture = TestBed.createComponent(PostForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
