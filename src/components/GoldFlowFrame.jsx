export default function GoldFlowFrame({
  children,
  as: Tag = 'div',
  flow = 'none',
  className = '',
  contentClassName = '',
  disabled,
  ...props
}) {
  return (
    <Tag
      className={`gold-flow-frame gold-flow-frame--${flow} ${className} ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      disabled={Tag === 'button' ? disabled : undefined}
      {...props}
    >
      <span className="gold-flow-frame__base" aria-hidden="true" />
      {flow === 'sweep' && (
        <span className="gold-flow-frame__glow" aria-hidden="true">
          <span className="gold-flow-frame__liquid" />
        </span>
      )}
      <span className={`gold-flow-frame__content ${contentClassName}`}>{children}</span>
    </Tag>
  )
}
