/**
 * Iconography catalog re-export shim.
 *
 * The Lucide → Phosphor migration catalog now lives in `@truchot/design-system/icons/catalog`.
 * Kept here so `@truchot/design-system` tokens and the iconography story keep
 * resolving `iconCatalog` / `iconLibrary` unchanged.
 */
export {
  iconCatalog,
  iconLibrary,
  type IconCatalog,
  type IconLibrary,
} from '../icons/catalog';
