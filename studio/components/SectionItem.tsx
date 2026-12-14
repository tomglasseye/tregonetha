import {Box, Flex, Switch, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'
import {set, unset, type ObjectItemProps} from 'sanity'

/**
 * A page-builder row with an on/off switch beside it.
 *
 * Off sets `disabled: true` on the section; on removes the key again, so a
 * section that was never switched off carries no extra data. The row fades
 * while off so it is obvious at a glance which sections the site is skipping.
 */
export function SectionItem(props: ObjectItemProps) {
  const off = (props.value as {disabled?: boolean} | undefined)?.disabled === true
  const label = off ? 'Hidden on the site — switch on to show it' : 'Showing on the site — switch off to hide it'

  const toggle = () => {
    props.inputProps.onChange(off ? unset(['disabled']) : set(true, ['disabled']))
  }

  return (
    <Flex align="center" gap={1}>
      <Box flex={1} style={{opacity: off ? 0.45 : 1, transition: 'opacity 150ms'}}>
        {props.renderDefault(props)}
      </Box>
      <Tooltip
        content={
          <Box padding={2}>
            <Text size={1}>{label}</Text>
          </Box>
        }
        placement="left"
        portal
      >
        <Box paddingX={2}>
          <Switch
            checked={!off}
            onChange={toggle}
            disabled={props.readOnly}
            aria-label={label}
          />
        </Box>
      </Tooltip>
    </Flex>
  )
}
