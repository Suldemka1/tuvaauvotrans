type ListProps<T> = {
    data: T[]
    renderItem: (item: T, index: number) => React.ReactNode
    className?: string
}

const List = <T,>({ data, renderItem, className }: ListProps<T>) => {
    return (
        <div className={className}>
            {data.map(renderItem)}
        </div>
    )
}

export { List };