type Post = {
    id: string | number
    title: string
    description: string
    content: string
    cover: string
    category?: string
    tags?: string[]
    isPublished: boolean
    createdAt: string
    updatedAt: string
}

type PostCreateInput = Omit<Post, 'id' | 'createdAt' | 'updatedAt'>;

export type { Post, PostCreateInput }