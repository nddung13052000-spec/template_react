export function Spinner({size, className,...props}: ComponentProps<'div' & {size?: 'xs' | 'sm'}>) {
    return <div className={cn(styles.spinner, className)} data-size={size} data-slot="spinner" {...props} />
}