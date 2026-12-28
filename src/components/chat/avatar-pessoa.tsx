import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { matiz, type Pessoa } from "@/lib/identidade"

export function AvatarPessoa({ id, nome }: Pessoa) {
  const cor = matiz(id)
  return (
    <Avatar aria-hidden="true" className="rounded-md after:hidden">
      <AvatarFallback
        className="rounded-md font-bold"
        style={{
          background: `hsl(${cor} 70% 78%)`,
          color: `hsl(${cor} 60% 16%)`,
        }}
      >
        {nome.trim().charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )
}
