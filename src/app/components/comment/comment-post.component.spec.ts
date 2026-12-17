import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentPost } from './comment-post.component';

describe('Comment', () => {
  let component: CommentPost;
  let fixture: ComponentFixture<CommentPost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentPost],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentPost);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
