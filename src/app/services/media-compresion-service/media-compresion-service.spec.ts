import { TestBed } from '@angular/core/testing';
import { MediaCompresionService } from './media-compresion-service';

describe('MediaCompresionService', () => {
  let service: MediaCompresionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MediaCompresionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
