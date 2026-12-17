import { Component, effect, inject, signal } from '@angular/core';
import { PostService } from '../../services/posts-service/post-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { PostForm } from '../post-form/post-form';
import { PostCard } from '../post-card/post-card';
import { Spinner } from '../spinner/spinner';
import { Post } from '../../modeles/postModele';

@Component({
  imports: [PostForm, PostCard, Spinner],
  selector: 'app-post-list',
  styleUrl: './post-list.css',
  templateUrl: './post-list.html',
})
export class PostList {
  private postService = inject(PostService);

  private initialPosts = toSignal(this.postService.getAllPosts(), { initialValue: [] as Post[] });
  posts = signal<Post[]>([]);


  constructor() {
    effect(() => {
      this.posts.set(this.initialPosts());
    });
  }

  onPostCreated(post: Post): void {
    this.posts.update(posts => [post, ...posts]);
  }


  onUpdatePost(updated: { id: number; likeCount: number; likedByConnectedUser: boolean; }): void {
    this.posts.update(posts =>
      posts.map(post =>
        post.id === updated.id
          ? {
            ...post,
            likeCount: updated.likeCount,
            likedByConnectedUser: updated.likedByConnectedUser
          }
          : post
      )
    );

  }
}
