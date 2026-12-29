import { type Merchant } from '../../domain/index.js';

interface VtexMerchant extends Merchant {
  salesChannel: string;
  regionId?: string;
  locale: string;
}

export {
  type VtexMerchant
};
