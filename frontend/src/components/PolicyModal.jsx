import { XCircle, AlertTriangle, UserCheck, X } from 'lucide-react'

export default function PolicyModal({ decision, onClose, onOverrideRequest, isOpen }) {
  if (!isOpen || !decision || decision.approved) return null

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div 
      onClick={handleBackdropClick}
      style={{
        position: 'fixed', 
        inset: 0, 
        zIndex: 300,
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: 16, 
        background: 'rgba(0,0,0,.4)',
        pointerEvents: 'auto',
      }} 
      className="animate-fade-in"
    >
      <div className="card animate-slide-up" style={{
        width: '100%', 
        maxWidth: 440,
        boxShadow: 'var(--shadow-lg)', 
        overflow: 'hidden',
        pointerEvents: 'auto',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 18px',
          background: 'var(--danger-bg)',
          borderBottom: '1px solid #f5c6c7',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(209,52,56,.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <XCircle size={18} style={{ color: 'var(--danger)' }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>Booking Blocked</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Policy &amp; Compliance Review</div>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ fontSize: 13, color: 'var(--text-sec)' }}>{decision.denial_reason}</p>

          {decision.policy_violations?.length > 0 && (
            <div style={{
              background: 'var(--danger-bg)', border: '1px solid #f5c6c7',
              borderRadius: 'var(--r)', padding: '12px 14px',
            }}>
              <div className="section-label" style={{ color: 'var(--danger)', marginBottom: 8 }}>
                Policy Violations
              </div>
              {decision.policy_violations.map((v, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                  <AlertTriangle size={13} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: 12, color: 'var(--danger)' }}>{v}</span>
                </div>
              ))}
            </div>
          )}

          {decision.price_changed && (
            <div style={{
              background: 'var(--warning-bg)', border: '1px solid #f5d78e',
              borderRadius: 'var(--r)', padding: '12px 14px',
            }}>
              <div className="section-label" style={{ color: 'var(--warning)', marginBottom: 4 }}>Price Changed</div>
              <p style={{ fontSize: 12, color: 'var(--warning)' }}>
                Original: <strong>${decision.original_price}</strong> → Current: <strong>${decision.new_price}</strong>
              </p>
            </div>
          )}

          {decision.override_available && (
            <div style={{
              background: 'var(--primary-lt)', border: '1px solid #bfdff9',
              borderRadius: 'var(--r)', padding: '12px 14px',
            }}>
              <div className="section-label" style={{ color: 'var(--primary)', marginBottom: 4 }}>
                Manager Override Available
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 8 }}>
                Request approval from <strong>{decision.override_approver}</strong> to proceed.
              </p>
              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: 12, padding: '5px 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={(e) => { e.stopPropagation(); onOverrideRequest(decision); }}
              >
                <UserCheck size={13} /> Request Override
              </button>
            </div>
          )}
        </div>

        <div style={{ padding: '0 20px 18px' }}>
          <button 
            type="button"
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center' }} 
            onClick={(e) => { e.stopPropagation(); onClose(); }}
          >
            Close &amp; Modify Search
          </button>
        </div>
      </div>
    </div>
  )
}
