import {useCallback, useMemo, type SyntheticEvent} from 'react'
import {Box, Switch, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'
import {set, unset, type ObjectItemProps, type RenderPreviewCallbackProps} from 'sanity'
import styled from 'styled-components'

/**
 * A page-builder row with an on/off switch beside its ⋯ menu.
 *
 * The switch goes in the preview's `status` slot, which Sanity draws at the
 * right-hand end of the row, just before the menu. Off sets `disabled: true` on
 * the section; on removes the key again, so a section that was never switched
 * off carries no extra data. While off, the row's thumbnail and text fade (the
 * switch itself stays solid) so it is obvious which sections the site skips.
 */
export function SectionItem(props: ObjectItemProps) {
  const off = (props.value as {disabled?: boolean} | undefined)?.disabled === true
  const {onChange, renderPreview} = props.inputProps
  const readOnly = Boolean(props.readOnly)

  const toggle = useCallback(() => {
    onChange(off ? unset(['disabled']) : set(true, ['disabled']))
  }, [off, onChange])

  const inputProps = useMemo(
    () => ({
      ...props.inputProps,
      renderPreview: (previewProps: RenderPreviewCallbackProps) =>
        renderPreview({
          ...previewProps,
          status: <SectionSwitch off={off} readOnly={readOnly} onToggle={toggle} />,
        }),
    }),
    [props.inputProps, renderPreview, off, readOnly, toggle],
  )

  return <Row data-off={off ? '' : undefined}>{props.renderDefault({...props, inputProps})}</Row>
}

function SectionSwitch({
  off,
  readOnly,
  onToggle,
}: {
  off: boolean
  readOnly: boolean
  onToggle: () => void
}) {
  const label = off ? 'Hidden on the site. Switch on to show it' : 'Showing on the site. Switch off to hide it'
  // The row is one big button that opens the section. Keep clicks and keys on
  // the switch from reaching it, or every toggle would also open the editor.
  const stop = (event: SyntheticEvent) => event.stopPropagation()

  return (
    <Tooltip
      content={
        <Box padding={2}>
          <Text size={1}>{label}</Text>
        </Box>
      }
      placement="top"
      portal
    >
      <span
        style={{display: 'inline-flex', lineHeight: 0}}
        onClick={stop}
        onMouseDown={stop}
        onPointerDown={stop}
        onKeyDown={stop}
      >
        <Switch checked={!off} onChange={onToggle} disabled={readOnly} aria-label={label} />
      </span>
    </Tooltip>
  )
}

/** Fades the thumbnail and title of a switched-off row, not the switch. */
const Row = styled.div`
  &[data-off] [data-testid='default-preview__header'],
  &[data-off] *:has(+ [data-testid='default-preview__header']) {
    opacity: 0.45;
    transition: opacity 150ms;
  }
`
