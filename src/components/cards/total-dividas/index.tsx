import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
// import { Label } from "@/components/shadcn/ui/label";
import { clientRoutes } from "@/modules/services/api/routes/client";
import { useQuery } from "@tanstack/react-query";
// import { Cell } from "jspdf-autotable";
import { Loader2, TrendingUp } from "lucide-react";
import React from "react";

// const chartConfig = {
//     visitors: {
//         label: "Visitors",
//     },
// } satisfies ChartConfig;

export default function CardTotalDividas() {
  const { data, isLoading } = useQuery({
    queryKey: ["totalDividas"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
  });

  const chartData = React.useMemo(() => {
    if (!Array.isArray(data)) return [];

    const counts = {
      PAGAS: 0,
      NAO_PAGAS: 0,
    };

    data.forEach((d) => {
      if (d.approval === "PAGA") counts.PAGAS += 1;
      else counts.NAO_PAGAS += 1;
    });

    return [
      {
        divida: "PAGA",
        visitors: counts.PAGAS,
        fill: "green",
      },
      {
        divida: "NAO_PAGAS",
        visitors: counts.NAO_PAGAS,
        fill: "red",
      },
    ];
  }, [data]);

  const totalDividas = chartData.reduce((acc, curr) => acc + curr.visitors, 0);

  return (
    <Card
      className="
        flex flex-col h-auto mb-4 
        w-[99%] max-w-md
        sm:max-w-lg
        md:max-w-full
        lg:max-w-2xl
        mx-auto
        border rounded-lg dark:bg-gray-800 dark:border-gray-700
      "
    >
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Dividas na Farmácia</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {isLoading || totalDividas === 0 ? (
          <div className="flex flex-col m-auto items-center justify-center my-2 relative top-5">
            <Loader2 />
          </div>
        ) : (
          <></>
        )}
        {/* // ) : ( */}
        {/* //   <ChartContainer */}
        {/* //     config={chartConfig}
        //     className="
        //       flex items-center mt-10 
        //       max-h-[280px] max-w-full
        //       mx-auto
        //       aspect-square
        //       sm:max-h-[320px]
        //       md:max-h-[350px]
        //       lg:max-h-[235px]
        //     "
        //     style={{ width: "100%" }}
        //   >
        //     <PieChart width={300} height={300}>
        //       <ChartTooltip
        //         cursor={false}
        //         content={<ChartTooltipContent hideLabel />}
        //       />
        //       <Pie
        //         data={chartData}
        //         dataKey="visitors"
        //         nameKey="user"
        //         innerRadius={60}
        //         strokeWidth={5}
        //         fill="var(--color-desktop)" // fallback
        //       >
        //         {chartData.map((entry, index) => (
        //           <Cell key={`cell-${index}`} fill={entry.fill} />
        //         ))}
        //         <Label
        //           content={({ viewBox }) => {
        //             if (viewBox && "cx" in viewBox && "cy" in viewBox) {
        //               return (
        //                 <text
        //                   x={viewBox.cx}
        //                   y={viewBox.cy}
        //                   textAnchor="middle"
        //                   dominantBaseline="middle"
        //                 >
        //                   <tspan
        //                     x={viewBox.cx}
        //                     y={viewBox.cy}
        //                     className="fill-foreground text-3xl font-bold"
        //                   >
        //                     {totalBiz}
        //                   </tspan>
        //                   <tspan
        //                     x={viewBox.cx}
        //                     y={(viewBox.cy || 0) + 24}
        //                     className="fill-muted-foreground"
        //                   >
        //                     {totalBiz === 1 ? "Negócio" : "Negócios"}
        //                   </tspan>
        //                 </text>
        //               );
        //             }
        //             return null;
        //           }}
        //         />
        //       </Pie>
        //     </PieChart>
        //   </ChartContainer>
        // )} */}
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex gap-2 leading-none text-muted-foreground">
          Este gráfico mostra o total de negócios no Kwenda Biz{" "}
          <TrendingUp className="h-4 w-4 text-teal-500" />
        </div>
      </CardFooter>
    </Card>
  );
}
