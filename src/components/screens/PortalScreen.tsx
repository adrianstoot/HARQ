import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileJson,
  Globe2,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
  UserCog,
  XCircle,
} from 'lucide-react';
import type { AppSettings } from '@/types/harq';
import {
  ALLOWED_LICENSES,
  loadPortalState,
  ROLE_PERMISSIONS,
  savePortalState,
  validatePackageInput,
  validateRawJsonPackage,
  VERIFIED_HARQ_CITIES,
  type AllowedLicense,
  type CertaintyTag,
  type CityPackage,
  type PackageDraftInput,
  type PortalRole,
  type PortalState,
} from '@/data/portalStore';
import './portal.css';

interface PortalScreenProps {
  mode: 'community' | 'admin';
  settings: AppSettings;
  onSwitchMode: (mode: 'community' | 'admin') => void;
}

const EMPTY_DRAFT: PackageDraftInput = {
  ciudad: '',
  pais: '',
  anioRepresentado: '',
  lat: '',
  lng: '',
  descripcion: '',
  autorNombre: '',
  fuenteUrl: '',
  certeza: 'probable',
  licencia: '',
  creditos: '',
  assetsLocales: '',
  confirmaLicencia: false,
};

export const PortalScreen: React.FC<PortalScreenProps> = ({ mode, settings, onSwitchMode }) => {
  const es = settings.lang === 'es';
  const [state, setState] = useState<PortalState>(loadPortalState);
  const [draft, setDraft] = useState<PackageDraftInput>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [previewPkg, setPreviewPkg] = useState<CityPackage | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [claimPkgId, setClaimPkgId] = useState('');
  const [claimAuthor, setClaimAuthor] = useState('');
  const [claimReason, setClaimReason] = useState('');

  useEffect(() => {
    savePortalState(state);
  }, [state]);

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeActorId) ?? state.members[0],
    [state.members, state.activeActorId],
  );
  const perms = ROLE_PERMISSIONS[activeMember.rol];

  const appendAudit = (prev: PortalState, accion: string, objetivo: string, detalle: string) => ({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fecha: new Date().toISOString(),
    actor: activeMember.nombre,
    rol: activeMember.rol,
    accion,
    objetivo,
    detalle,
  });

  const handleJsonUpload = async (file: File | undefined) => {
    if (!file) return;
    setErrors([]);
    if (!file.name.toLowerCase().endsWith('.json')) {
      setErrors(['Solo se aceptan archivos .json de datos (nunca código ejecutable).']);
      return;
    }
    const text = await file.text();
    const parsed = validateRawJsonPackage(text);
    if (parsed.error) {
      setErrors([parsed.error]);
      return;
    }
    setDraft((cur) => ({ ...cur, ...parsed.draft }));
    setNotice('Archivo .json validado y precargado (falta confirmar licencia y enviar a revisión).');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!perms.canSubmit) {
      setErrors(['Tu rol actual no tiene permiso para enviar paquetes.']);
      return;
    }
    const errs = validatePackageInput(draft);
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    const now = new Date().toISOString();
    const latNum = draft.lat.trim() === '' ? null : Number(draft.lat);
    const lngNum = draft.lng.trim() === '' ? null : Number(draft.lng);

    if (editingId) {
      setState((prev) => {
        const target = prev.packages.find((p) => p.id === editingId);
        if (!target) return prev;
        if (target.autorId !== activeMember.id && !perms.canPublishOrWithdraw) return prev;
        const updated = prev.packages.map((p) =>
          p.id === editingId
            ? {
                ...p,
                ciudad: draft.ciudad.trim(),
                pais: draft.pais.trim(),
                anioRepresentado: draft.anioRepresentado.trim(),
                lat: latNum,
                lng: lngNum,
                descripcion: draft.descripcion.trim(),
                autorNombre: draft.autorNombre.trim(),
                fuentes: [draft.fuenteUrl.trim()],
                certeza: draft.certeza,
                licencia: draft.licencia as AllowedLicense,
                creditos: draft.creditos.trim(),
                assetsLocales: draft.assetsLocales.trim() || 'Solo datos (sin activos binarios)',
                status: 'pendiente' as const,
                actualizadoEn: now,
              }
            : p,
        );
        return {
          ...prev,
          packages: updated,
          auditLog: [appendAudit(prev, 'EDITAR_PAQUETE', editingId, `Reenviado por ${activeMember.nombre}`), ...prev.auditLog],
        };
      });
      setEditingId(null);
      setNotice('Paquete actualizado y devuelto a la cola de revisión de Jalal.');
    } else {
      const id = `com-${draft.ciudad.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      const pkg: CityPackage = {
        id,
        ciudad: draft.ciudad.trim(),
        pais: draft.pais.trim(),
        anioRepresentado: draft.anioRepresentado.trim(),
        lat: latNum,
        lng: lngNum,
        descripcion: draft.descripcion.trim(),
        autorNombre: draft.autorNombre.trim(),
        autorId: activeMember.id,
        fuentes: [draft.fuenteUrl.trim()],
        certeza: draft.certeza,
        licencia: draft.licencia as AllowedLicense,
        creditos: draft.creditos.trim(),
        assetsLocales: draft.assetsLocales.trim() || 'Solo datos (sin activos binarios)',
        tier: 'comunidad_en_revision',
        status: 'pendiente',
        creadoEn: now,
        actualizadoEn: now,
      };
      setState((prev) => ({
        ...prev,
        packages: [pkg, ...prev.packages],
        auditLog: [appendAudit(prev, 'ENVIAR_PAQUETE', id, `${pkg.ciudad} (${pkg.licencia}) → cola de revisión`), ...prev.auditLog],
      }));
      setNotice(`Paquete «${pkg.ciudad}» enviado a la cola de revisión. No se publica sin aprobación de Jalal.`);
    }
    setDraft(EMPTY_DRAFT);
  };

  const moderate = (pkg: CityPackage, nextStatus: CityPackage['status']) => {
    if ((nextStatus === 'aprobada' || nextStatus === 'rechazada' || nextStatus === 'retirada') && !perms.canPublishOrWithdraw) {
      setErrors(['Solo el propietario Jalal puede aprobar, rechazar o retirar paquetes.']);
      return;
    }
    if (nextStatus === 'cambios_pedidos' && !perms.canReview) {
      setErrors(['No tienes permiso de revisión.']);
      return;
    }
    setErrors([]);
    setState((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id === pkg.id
          ? {
              ...p,
              status: nextStatus,
              notaRevision: reviewNote.trim() || p.notaRevision,
              actualizadoEn: new Date().toISOString(),
            }
          : p,
      ),
      auditLog: [
        appendAudit(prev, `ESTADO_${nextStatus.toUpperCase()}`, pkg.id, reviewNote.trim() || `${pkg.ciudad} → ${nextStatus}`),
        ...prev.auditLog,
      ],
    }));
    setNotice(`${pkg.ciudad}: estado actualizado a «${nextStatus}».`);
    setReviewNote('');
  };

  const changeRole = (memberId: string, nextRole: PortalRole) => {
    if (!perms.canManageRoles) return;
    if (memberId === 'jalal') return; // Owner locked permanently
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, rol: nextRole } : m)),
      auditLog: [appendAudit(prev, 'CAMBIAR_ROL', memberId, `Rol asignado: ${nextRole}`), ...prev.auditLog],
    }));
  };

  const addClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimPkgId || !claimAuthor.trim() || !claimReason.trim()) return;
    const id = `clm-${Date.now().toString(36)}`;
    setState((prev) => ({
      ...prev,
      claims: [
        { id, paqueteId: claimPkgId, reclamante: claimAuthor.trim(), motivo: claimReason.trim(), estado: 'abierta', creadaEn: new Date().toISOString() },
        ...prev.claims,
      ],
      auditLog: [appendAudit(prev, 'ABRIR_RECLAMACION', claimPkgId, claimReason.trim()), ...prev.auditLog],
    }));
    setClaimAuthor('');
    setClaimReason('');
  };

  const resolveClaim = (id: string) => {
    if (!perms.canPublishOrWithdraw) return;
    setState((prev) => ({
      ...prev,
      claims: prev.claims.map((c) => (c.id === id ? { ...c, estado: 'resuelta' } : c)),
      auditLog: [appendAudit(prev, 'RESOLVER_RECLAMACION', id, 'Marcada como resuelta por propietario'), ...prev.auditLog],
    }));
  };

  const exportApprovedJson = () => {
    const data = {
      exportedBy: activeMember.nombre,
      exportedAt: new Date().toISOString(),
      approvedCommunityPackages: state.packages.filter((p) => p.status === 'aprobada'),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'harq-paquetes-aprobados.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const allPublishedCommunity = state.packages.filter((p) => p.status === 'aprobada');
  const communityInReview = state.packages.filter((p) => p.status !== 'aprobada' && p.status !== 'retirada');

  return (
    <main className="hpt-root" data-harq-portal={mode}>
      <header className="hpt-header">
        <div>
          <span className="hpt-kicker">
            <ShieldCheck size={12} /> HARQ · {es ? "LET'S REBUILD THE WORLD" : "LET'S REBUILD THE WORLD"}
          </span>
          <h1 className="hq-display">
            {mode === 'community'
              ? (es ? 'Portal de Ciudades de la Comunidad' : 'Community Cities Portal')
              : (es ? 'Back Office Privado · Propietario Jalal' : 'Private Back Office · Owner Jalal')}
          </h1>
          <p className="hpt-sub">
            {es
              ? 'Solo paquetes de datos validados (nunca código ejecutable). Nada se publica sin aprobación explícita de Jalal.'
              : 'Validated data-only packages (never executable code). Nothing publishes without Jalal’s approval.'}
          </p>
        </div>

        <div className="hpt-header-right">
          <div className="hpt-mode-tabs">
            <button type="button" className={mode === 'community' ? 'is-active' : ''} onClick={() => onSwitchMode('community')} data-portal-tab="community">
              {es ? 'Portal Comunidad' : 'Community Portal'}
            </button>
            <button type="button" className={mode === 'admin' ? 'is-active' : ''} onClick={() => onSwitchMode('admin')} data-portal-tab="admin">
              <Lock size={12} /> {es ? 'Back Office' : 'Back Office'}
            </button>
          </div>

          <label className="hpt-role-switch" title="Simulación local de roles (sin servidor de autenticación real)">
            <UserCog size={13} />
            <select
              value={state.activeActorId}
              onChange={(e) => {
                setErrors([]);
                setNotice(null);
                setState((prev) => ({ ...prev, activeActorId: e.target.value }));
              }}
              data-portal-role-select
            >
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} [{m.rol}]
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="hpt-caveat">
        <AlertTriangle size={13} />
        <span>
          {es
            ? 'Aviso transparente: esta consola persiste en localStorage (harq_portal_v1) como prototipo funcional sin backend ni autenticación de servidor real.'
            : 'Honest note: this console persists in localStorage (harq_portal_v1) as a functional prototype without server-side authentication.'}
        </span>
      </div>

      {errors.length > 0 && (
        <div className="hpt-alert is-err" role="alert" data-portal-errors>
          <ul>
            {errors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}
      {notice && <div className="hpt-alert is-ok" data-portal-notice>{notice}</div>}

      {/* ═══════════════ PORTAL COMUNITARIO ═══════════════ */}
      {mode === 'community' && (
        <div className="hpt-grid">
          <section className="hpt-panel">
            <h2>
              <CheckCircle2 size={15} color="#34d399" /> {es ? 'Nivel 1 · Verificada HARQ' : 'Tier 1 · HARQ Verified'} ({VERIFIED_HARQ_CITIES.length})
            </h2>
            <div className="hpt-city-list">
              {VERIFIED_HARQ_CITIES.map((c) => (
                <article key={c.id} className="hpt-city-card is-verified">
                  <div className="hpt-city-top">
                    <strong>{c.ciudad} · {c.pais}</strong>
                    <span className="hpt-pill is-green">VERIFICADA HARQ</span>
                  </div>
                  <small>{c.anioRepresentado} · {c.autorNombre} · certeza: {c.certeza} · licencia: {c.licencia}</small>
                  <p>{c.descripcion}</p>
                  <small className="hpt-muted">Créditos: {c.creditos} · Activos locales: {c.assetsLocales}</small>
                </article>
              ))}
            </div>

            {allPublishedCommunity.length > 0 && (
              <>
                <h2 style={{ marginTop: 18 }}>
                  {es ? 'Comunidad aprobada por Jalal' : 'Community approved by Jalal'} ({allPublishedCommunity.length})
                </h2>
                <div className="hpt-city-list">
                  {allPublishedCommunity.map((c) => (
                    <article key={c.id} className="hpt-city-card is-approved">
                      <div className="hpt-city-top">
                        <strong>{c.ciudad} · {c.pais}</strong>
                        <span className="hpt-pill is-gold">APROBADA POR JALAL</span>
                      </div>
                      <small>{c.anioRepresentado} · {c.autorNombre} · {c.certeza} · {c.licencia}</small>
                      <p>{c.descripcion}</p>
                    </article>
                  ))}
                </div>
              </>
            )}

            <h2 style={{ marginTop: 18 }}>
              <AlertTriangle size={15} color="#fbbf24" /> {es ? 'Nivel 2 · Comunidad en revisión' : 'Tier 2 · Community in review'} ({communityInReview.length})
            </h2>
            {communityInReview.length === 0 ? (
              <p className="hpt-muted">{es ? 'No hay paquetes pendientes de revisión todavía.' : 'No packages awaiting review yet.'}</p>
            ) : (
              <div className="hpt-city-list">
                {communityInReview.map((c) => (
                  <article key={c.id} className="hpt-city-card is-review">
                    <div className="hpt-city-top">
                      <strong>{c.ciudad} · {c.pais}</strong>
                      <span className="hpt-pill is-amber">{c.status.toUpperCase()}</span>
                    </div>
                    <small>{c.anioRepresentado} · {c.autorNombre} · {c.certeza} · {c.licencia}</small>
                    <p>{c.descripcion}</p>
                    {c.notaRevision && <small className="hpt-note">Nota revisión: {c.notaRevision}</small>}
                    {(c.autorId === activeMember.id || perms.canPublishOrWithdraw) && (
                      <button
                        type="button"
                        className="hpt-mini-btn"
                        onClick={() => {
                          setEditingId(c.id);
                          setDraft({
                            ciudad: c.ciudad,
                            pais: c.pais,
                            anioRepresentado: c.anioRepresentado,
                            lat: c.lat === null ? '' : String(c.lat),
                            lng: c.lng === null ? '' : String(c.lng),
                            descripcion: c.descripcion,
                            autorNombre: c.autorNombre,
                            fuenteUrl: c.fuentes[0] ?? '',
                            certeza: c.certeza,
                            licencia: c.licencia,
                            creditos: c.creditos,
                            assetsLocales: c.assetsLocales,
                            confirmaLicencia: true,
                          });
                        }}
                      >
                        {es ? 'Editar (solo propio / propietario)' : 'Edit (own / owner)'}
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="hpt-panel">
            <h2><Upload size={15} /> {es ? 'Enviar paquete de datos (JSON sin código)' : 'Submit data package (code-free JSON)'}</h2>
            {!perms.canSubmit ? (
              <p className="hpt-muted">
                {es ? 'El rol «visitante» solo explora. Cambia a «autor», «editor» o «propietario» arriba para probar el envío.' : 'Visitor role is read-only.'}
              </p>
            ) : (
              <form className="hpt-form" onSubmit={handleSubmit} data-portal-submit-form>
                <label className="hpt-file-btn">
                  <FileJson size={14} />
                  <span>{es ? 'Cargar archivo .json (opcional)' : 'Load .json file (optional)'}</span>
                  <input type="file" accept=".json,application/json" onChange={(e) => void handleJsonUpload(e.target.files?.[0])} hidden />
                </label>

                <div className="hpt-two">
                  <label>Ciudad *<input value={draft.ciudad} onChange={(e) => setDraft({ ...draft, ciudad: e.target.value })} placeholder="Ej. Toledo" /></label>
                  <label>País *<input value={draft.pais} onChange={(e) => setDraft({ ...draft, pais: e.target.value })} placeholder="España" /></label>
                </div>
                <div className="hpt-two">
                  <label>Año / corte representado *<input value={draft.anioRepresentado} onChange={(e) => setDraft({ ...draft, anioRepresentado: e.target.value })} placeholder="c. 1250 d. C." /></label>
                  <label>Autoría *<input value={draft.autorNombre} onChange={(e) => setDraft({ ...draft, autorNombre: e.target.value })} placeholder="Nombre / institución" /></label>
                </div>
                <div className="hpt-two">
                  <label>Latitud (vacío = null)<input value={draft.lat} onChange={(e) => setDraft({ ...draft, lat: e.target.value })} placeholder="39.8628" /></label>
                  <label>Longitud (vacío = null)<input value={draft.lng} onChange={(e) => setDraft({ ...draft, lng: e.target.value })} placeholder="-4.0273" /></label>
                </div>
                <label>Ficha científica *<textarea rows={3} value={draft.descripcion} onChange={(e) => setDraft({ ...draft, descripcion: e.target.value })} placeholder="Descripción urbana y arquitectónica verificable (mín. 40 caracteres)…" /></label>
                <div className="hpt-two">
                  <label>
                    Certeza *
                    <select value={draft.certeza} onChange={(e) => setDraft({ ...draft, certeza: e.target.value as CertaintyTag })}>
                      <option value="verificada">verificada</option>
                      <option value="probable">probable</option>
                      <option value="hipotetica">hipotetica</option>
                    </select>
                  </label>
                  <label>
                    Licencia obligatoria *
                    <select value={draft.licencia} onChange={(e) => setDraft({ ...draft, licencia: e.target.value })}>
                      <option value="">— Selecciona licencia —</option>
                      {ALLOWED_LICENSES.map((lic) => <option key={lic} value={lic}>{lic}</option>)}
                    </select>
                  </label>
                </div>
                <label>Fuente documental (https://…, sin Wikipedia) *<input value={draft.fuenteUrl} onChange={(e) => setDraft({ ...draft, fuenteUrl: e.target.value })} placeholder="https://whc.unesco.org/..." /></label>
                <div className="hpt-two">
                  <label>Créditos obligatorios *<input value={draft.creditos} onChange={(e) => setDraft({ ...draft, creditos: e.target.value })} placeholder="Autor, colección, año" /></label>
                  <label>Ruta assets locales (sin Sketchfab)<input value={draft.assetsLocales} onChange={(e) => setDraft({ ...draft, assetsLocales: e.target.value })} placeholder="assets/ciudades/toledo/" /></label>
                </div>
                <label className="hpt-check">
                  <input type="checkbox" checked={draft.confirmaLicencia} onChange={(e) => setDraft({ ...draft, confirmaLicencia: e.target.checked })} />
                  <span>{es ? 'Confirmo registro de licencia completo y ausencia de código ejecutable o enlaces externos.' : 'I confirm complete license metadata and zero executable code or external links.'}</span>
                </label>

                <button type="submit" className="hpt-primary-btn" data-portal-submit-btn>
                  {editingId ? (es ? 'Guardar y reenviar a revisión' : 'Save & resubmit') : (es ? 'Enviar a cola de revisión' : 'Submit to review queue')}
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {/* ═══════════════ BACK OFFICE PRIVADO (JALAL) ═══════════════ */}
      {mode === 'admin' && (
        !perms.canAccessBackOffice ? (
          <section className="hpt-panel hpt-locked" data-portal-locked>
            <Lock size={28} color="#e4c587" />
            <h2>{es ? 'Acceso restringido' : 'Restricted access'}</h2>
            <p>
              {es
                ? `Tu rol actual («${activeMember.rol}») no puede abrir el Back Office. Solo el propietario Jalal publica, aprueba o retira; un editor invitado solo revisa.`
                : `Role “${activeMember.rol}” cannot open the Back Office.`}
            </p>
          </section>
        ) : (
          <div className="hpt-admin-stack" data-portal-admin>
            <section className="hpt-panel">
              <div className="hpt-row-between">
                <h2>{es ? 'Cola de revisión' : 'Review queue'} ({state.packages.length})</h2>
                <button type="button" className="hpt-mini-btn" onClick={exportApprovedJson}>
                  <Download size={13} /> {es ? 'Exportar aprobados (.json)' : 'Export approved (.json)'}
                </button>
              </div>

              <label className="hpt-note-input">
                <span>{es ? 'Nota de revisión / motivo (opcional):' : 'Review note:'}</span>
                <input value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} placeholder="Ej. Falta verificar fecha o fuente oficial…" />
              </label>

              {state.packages.length === 0 ? (
                <p className="hpt-muted">{es ? 'Cola vacía. Envía un paquete en «Portal Comunidad» para probar aprobación, correcciones o retirada.' : 'Queue is empty.'}</p>
              ) : (
                <div className="hpt-city-list">
                  {state.packages.map((pkg) => (
                    <article key={pkg.id} className="hpt-city-card" data-admin-pkg={pkg.id}>
                      <div className="hpt-city-top">
                        <strong>{pkg.ciudad} · {pkg.pais} ({pkg.anioRepresentado})</strong>
                        <span className="hpt-pill is-amber">{pkg.status.toUpperCase()}</span>
                      </div>
                      <small>{pkg.autorNombre} · certeza: {pkg.certeza} · licencia: {pkg.licencia} · {pkg.lat === null ? 'coords: null' : `${pkg.lat}, ${pkg.lng}`}</small>
                      <p>{pkg.descripcion}</p>
                      <div className="hpt-action-row">
                        <button type="button" className="hpt-mini-btn" onClick={() => setPreviewPkg(pkg)}>
                          <Globe2 size={12} /> {es ? 'Vista previa en globo' : 'Globe preview'}
                        </button>
                        {perms.canReview && (
                          <button type="button" className="hpt-mini-btn is-amber" onClick={() => moderate(pkg, 'cambios_pedidos')}>
                            {es ? 'Pedir correcciones' : 'Request changes'}
                          </button>
                        )}
                        {perms.canPublishOrWithdraw && (
                          <>
                            <button type="button" className="hpt-mini-btn is-green" data-admin-approve={pkg.id} onClick={() => moderate(pkg, 'aprobada')}>
                              <CheckCircle2 size={12} /> {es ? 'Aprobar y publicar' : 'Approve'}
                            </button>
                            <button type="button" className="hpt-mini-btn is-red" onClick={() => moderate(pkg, 'rechazada')}>
                              <XCircle size={12} /> {es ? 'Rechazar' : 'Reject'}
                            </button>
                            <button type="button" className="hpt-mini-btn is-red" data-admin-withdraw={pkg.id} onClick={() => moderate(pkg, 'retirada')}>
                              <Trash2 size={12} /> {es ? 'Retirar al instante' : 'Withdraw'}
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {previewPkg && (
                <div className="hpt-globe-preview" data-globe-preview>
                  <div className="hpt-row-between">
                    <strong><Globe2 size={13} /> {es ? 'Vista previa como en el Globo 360°' : 'Globe 360° Preview'}</strong>
                    <button type="button" className="hpt-mini-btn" onClick={() => setPreviewPkg(null)}>×</button>
                  </div>
                  <div className="hpt-globe-card">
                    <span className="hpt-globe-dot" />
                    <div>
                      <strong>{previewPkg.ciudad} · {previewPkg.pais}</strong>
                      <small>
                        {previewPkg.lat === null ? 'Sin coordenada verificada (null)' : `${previewPkg.lat.toFixed(5)}°, ${previewPkg.lng?.toFixed(5)}°`} · {previewPkg.anioRepresentado} · {previewPkg.certeza} · {previewPkg.licencia}
                      </small>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <div className="hpt-two-panels">
              <section className="hpt-panel">
                <h2>{es ? 'Autores y roles' : 'Authors & roles'}</h2>
                <div className="hpt-city-list">
                  {state.members.map((m) => (
                    <div key={m.id} className="hpt-row-between hpt-member-row">
                      <span>{m.nombre}</span>
                      {m.bloqueado || !perms.canManageRoles ? (
                        <span className="hpt-pill is-gold">{m.rol.toUpperCase()}</span>
                      ) : (
                        <select value={m.rol} onChange={(e) => changeRole(m.id, e.target.value as PortalRole)}>
                          <option value="editor">editor</option>
                          <option value="autor">autor</option>
                          <option value="visitante">visitante</option>
                        </select>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="hpt-panel">
                <h2>{es ? 'Reclamaciones y licencias' : 'Claims & licenses'} ({state.claims.length})</h2>
                <form className="hpt-claim-form" onSubmit={addClaim}>
                  <input value={claimPkgId} onChange={(e) => setClaimPkgId(e.target.value)} placeholder="ID paquete" />
                  <input value={claimAuthor} onChange={(e) => setClaimAuthor(e.target.value)} placeholder="Reclamante" />
                  <input value={claimReason} onChange={(e) => setClaimReason(e.target.value)} placeholder="Motivo / licencia" />
                  <button type="submit" className="hpt-mini-btn">+</button>
                </form>
                {state.claims.map((cl) => (
                  <div key={cl.id} className="hpt-row-between hpt-member-row">
                    <span><strong>{cl.paqueteId}</strong>: {cl.motivo} ({cl.reclamante})</span>
                    {cl.estado === 'abierta' && perms.canPublishOrWithdraw ? (
                      <button type="button" className="hpt-mini-btn is-green" onClick={() => resolveClaim(cl.id)}>Resolver</button>
                    ) : (
                      <span className="hpt-pill is-green">{cl.estado}</span>
                    )}
                  </div>
                ))}
              </section>
            </div>

            <section className="hpt-panel">
              <h2>{es ? 'Registro de cambios (audit log)' : 'Audit log'} ({state.auditLog.length})</h2>
              <ul className="hpt-audit-list">
                {state.auditLog.slice(0, 20).map((entry) => (
                  <li key={entry.id}>
                    <code>{entry.fecha.slice(0, 19).replace('T', ' ')}</code> · <strong>{entry.actor}</strong> [{entry.rol}] · <em>{entry.accion}</em> · {entry.objetivo} — {entry.detalle}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )
      )}
    </main>
  );
};
