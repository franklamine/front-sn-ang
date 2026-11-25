import { Component } from '@angular/core';
import {AsideGauche} from '../../components/aside-gauche/aside-gauche';
import {AsideDroite} from '../../components/aside-droite/aside-droite';
import {PostList} from '../../components/post-list/post-list';

@Component({
  imports: [AsideGauche, AsideDroite, PostList],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {}
