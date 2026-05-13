/*
 * Public API Surface of ui-kit
 */

export * from './lib/components/button/button';
export * from './lib/components/modal/modal';
export * from './lib/components/slide-over/slide-over.component';

// Config
export * from './lib/config/api-config.token';

// Models
export * from './lib/models/auth.models';
export * from './lib/models/user.models';
export * from './lib/models/federation.models';
export * from './lib/models/mutuelle.models';
export * from './lib/models/adhesion.models';
export * from './lib/models/geographic.models';
export * from './lib/models/health-center.models';
export * from './lib/models/actualite.model';
export * from './lib/models/documentation.model';
export type { PaiementSoinDTO } from './lib/models/cotisation.models';





// Services
export * from './lib/services/auth.service';
export * from './lib/services/user.service';
export * from './lib/services/role.service';
export * from './lib/services/permission.service';
export * from './lib/services/federation.service';
export * from './lib/services/union.service';
export * from './lib/services/mutuelle.service';
export * from './lib/services/service-medical.service';
export * from './lib/services/health-center.service';
export * from './lib/services/health-center-type.service';
export * from './lib/services/adhesion.service';
export * from './lib/services/loader.service';
export * from './lib/services/region.service';
export * from './lib/services/province.service';
export * from './lib/services/commune.service';
export * from './lib/services/notification.service';
export * from './lib/services/pack.service';
export * from './lib/services/cotisation.service';
export * from './lib/services/actualite.service';
export * from './lib/services/documentation.service';
export * from './lib/guards/auth.guard';

// Export Parrain models and services from core
export type { Parrain, CreateParrainDto } from '@mutuelle/core';
export { ParrainService } from '@mutuelle/core';

export * from './lib/interceptors/auth.interceptor';
export * from './lib/components/toast-container.component';
