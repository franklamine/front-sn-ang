import { Service } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';

@Service()
export class AlertService {
  private isDarkMode(): boolean {
    return document.documentElement.classList.contains('dark');
  }

  private getTheme() {
    const dark = this.isDarkMode();

    return {
      background: dark ? '#242526' : '#ffffff',
      color: dark ? '#e4e6eb' : '#1c1e21',
      confirmButtonColor: dark ? '#4599ff' : '#1877f2',
      cancelButtonColor: dark ? '#65676b' : '#65676b',
    };
  }

  // Notifications Toast
  toast(title: string, icon: SweetAlertIcon = 'success') {
    const theme = this.getTheme();

    return Swal.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true,
      background: theme.background,
      color: theme.color,
      customClass: {
        popup: 'app-toast',
      },
    });
  }

  success(message: string) {
    return this.toast(message, 'success');
  }

  error(message: string) {
    return this.toast(message, 'error');
  }

  warning(message: string) {
    return this.toast(message, 'warning');
  }

  info(message: string) {
    return this.toast(message, 'info');
  }

  // Confirmation avant suppression
  confirmDelete(title = 'Êtes-vous sûr ?', message = 'Cette action est irréversible.') {
    const theme = this.getTheme();

    return Swal.fire({
      title,
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      focusCancel: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: theme.cancelButtonColor,
      background: theme.background,
      color: theme.color,
    });
  }

  // Confirmation personnalisée
  confirm(title: string, message: string, confirmText = 'Confirmer') {
    const theme = this.getTheme();

    return Swal.fire({
      title,
      text: message,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      background: theme.background,
      color: theme.color,
      confirmButtonColor: theme.confirmButtonColor,
      cancelButtonColor: theme.cancelButtonColor,
    });
  }
}
