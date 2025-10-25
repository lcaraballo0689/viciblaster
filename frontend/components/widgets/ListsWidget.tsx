import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";

interface ListData {
  id: string;
  name: string;
  total: number;
  contacted: number;
  progress: number;
}

interface ListsWidgetProps {
  lists: ListData[];
}

export function ListsWidget({ lists }: ListsWidgetProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle>Avance por Lista</CardTitle>
        <CardDescription>Progreso detallado de cada lista</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto min-h-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Nombre de Lista</TableHead>
              <TableHead className="text-right">Total Contactos</TableHead>
              <TableHead className="text-right">Contactados</TableHead>
              <TableHead className="text-right">Pendientes</TableHead>
              <TableHead>Progreso</TableHead>
              <TableHead className="text-right">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lists.map((list) => {
              const pending = list.total - list.contacted;
              return (
                <TableRow key={list.id}>
                  <TableCell className="text-slate-600">{list.id}</TableCell>
                  <TableCell className="text-slate-900">{list.name}</TableCell>
                  <TableCell className="text-right text-slate-900">
                    {list.total.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-slate-900">
                    {list.contacted.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-slate-600">
                    {pending.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Progress value={list.progress} className="h-2 flex-1" />
                      <span className="text-slate-600 text-sm min-w-[45px] text-right">
                        {list.progress}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={
                        list.progress >= 70
                          ? "default"
                          : list.progress >= 40
                            ? "secondary"
                            : "outline"
                      }
                      className={
                        list.progress >= 70
                          ? "bg-green-100 text-green-700 border-green-200"
                          : list.progress >= 40
                            ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                      }
                    >
                      {list.progress >= 70
                        ? "Avanzado"
                        : list.progress >= 40
                          ? "En Progreso"
                          : "Inicial"}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
