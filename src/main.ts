import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig, hydrationConfig } from './app/app.config';

// Development uses CSR; production HTML is hydrated when the marker exists.
const config = document.querySelector('cs-root[ngh]')
  ? mergeApplicationConfig(appConfig, hydrationConfig)
  : appConfig;

bootstrapApplication(AppComponent, config).catch(error => console.error('Falha ao iniciar a aplicação:', error));
