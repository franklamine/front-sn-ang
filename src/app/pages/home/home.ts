import { Component } from '@angular/core';
import {AsideGauche} from '../../components/aside-gauche/aside-gauche';
import {AsideDroite} from '../../components/aside-droite/aside-droite';
import {Posts} from '../../components/posts/posts';

@Component({
  imports: [AsideGauche, AsideDroite, Posts],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {}
