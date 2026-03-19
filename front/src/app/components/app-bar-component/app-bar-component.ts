import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { LoginService } from '../../services/login/login-service';
import { ClientModel } from '../../models/Client.model';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-app-bar-component',
  imports: [
    NgClass,
  ],
  templateUrl: './app-bar-component.html',
  styleUrls: ['./app-bar-component.css'],
  standalone: true
})
export class AppBarComponent implements OnInit {

  // Injections
  router = inject(Router);
  loginService = inject(LoginService);

  // États
  activeTab = signal<string>('');
  client = signal<ClientModel | null>(null);
  isScrolled = signal(false);
  isMenuOpen = signal(false);

  // Navigation items
  navItems = computed(() => {
    const items = [
      {
        path: '/comptes',
        label: 'Comptes',
        icon: '🏦',
        description: 'Gestion des comptes'
      },
      {
        path: '/operations',
        label: 'Opérations',
        icon: '💳',
        description: 'Transactions bancaires'
      },
      {
        path: '/transactions',
        label: 'Historique',
        icon: '📊',
        description: 'Historique des transactions'
      }
    ];

    // Add admin link if user is admin
    const user = this.loginService.user();
    console.log('Nav check - User:', user);
    console.log('Nav check - User role:', user?.role);
    if (user && user.role === 'ADMIN') {
      console.log('Adding admin menu item');
      items.push({
        path: '/admin',
        label: 'Admin',
        icon: '⚙️',
        description: 'Administration'
      });
    }

    return items;
  });

  // User profile data (computed from client)
  userProfile = computed(() => {
    const currentClient = this.client();
    if (!currentClient) return null;

    return {
      initials: `${currentClient.prenom?.charAt(0) || ''}${currentClient.nom?.charAt(0) || ''}`.toUpperCase(),
      fullName: `${currentClient.prenom} ${currentClient.nom}`,
      // Utilisez le modèle du client au lieu de l'email
      model: currentClient.courriel || 'Standard',
      // Rôle par défaut basé sur le type de client
    };
  });

  ngOnInit(): void {
    // Initialize client - gérer le cas où client() peut retourner undefined
    const initialClient = this.loginService.client();
    this.client.set(initialClient || null);

    // Track active tab based on route
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      const currentUrl = this.router.url;
      const activeItem = this.navItems().find(item => currentUrl.includes(item.path));
      this.activeTab.set(activeItem?.path || '');
    });

    // Handle scroll for header effects
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', () => {
        this.isScrolled.set(window.scrollY > 20);
      });
    }
  }

  /**
   * Changes the active tab and navigates
   */
  changeButton(tabName: string): void {
    this.activeTab.set(tabName);
    this.router.navigate([tabName]);
    this.isMenuOpen.set(false); // Close mobile menu
  }

  /**
   * Navigates to login page
   */
  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  /**
   * Handles logout
   */
  logout(event: Event): void {
    event.preventDefault();
    this.loginService.logout();
    this.router.navigate(['/login']);
  }

  /**
   * Toggles mobile menu
   */
  toggleMenu(): void {
    this.isMenuOpen.update(state => !state);
  }

  /**
   * Navigates to user profile
   */
  navigateToProfile(): void {
    this.router.navigate(['/profile']);
    this.isMenuOpen.set(false);
  }

  /**
   * Navigates to dashboard
   */
  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
    this.isMenuOpen.set(false);
  }

  /**
   * Gets greeting based on time of day
   */
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  }

  /**
   * Gets current time for display
   */
  getCurrentTime(): string {
    return new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Gets active tab label
   */
  getActiveTabLabel(): string {
    const activeItem = this.navItems().find(item => item.path === this.activeTab());
    return activeItem?.label || 'Tableau de bord';
  }
}
