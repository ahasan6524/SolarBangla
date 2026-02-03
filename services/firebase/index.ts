// Firebase Services Index
// Central export point for all Firebase services

// Authentication
export * from './auth.service';

// User Management
export * from './user.service';

// Vendor Management
export * from './vendor.service';

// Quote Management
export * from './quote.service';

// Project Management
export * from './project.service';

// Service Management
export * from './service.service';

// Storage Management
export * from './storage.service';

// Firebase Config
export { auth, db, storage } from '../../config/firebase.config';
