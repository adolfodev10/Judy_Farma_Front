import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import { TrendingUp } from "lucide-react";

export default function CardTotalLucroByMonth() {
  return (
    <Card className="flex flex-col h-auto mb-2 max-w-full w-full sm:w-[500px] m-auto md:w-full lg:w-full xl:w-full 2xl:w-full">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Lucros por mês</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {/* <ChartContainer config={chartConfig}> */}
        {/* <ResponsiveContainer width="100%" height={300}> */}
        {/* <BarChart */}
        {/* //   accessibilityLayer */}
        {/* //   data={chartData} */}
        {/* //   margin={{ */}
        {/* //     top: 20, */}
        {/* //     right: 20, */}
        {/* //     left: 0, */}
        {/* //     bottom: 20, */}
        {/* //   }} */}
        {/* // > */}
        {/* <CartesianGrid vertical={false} strokeDasharray="3 3" /> */}
        {/* <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={20}
                axisLine={false}
                tickFormatter={(value) => String(value).slice(0, 3)}
                tick={{ fontSize: 12, fontWeight: "bold" }}
              /> */}
        {/* <RechartsTooltip
                cursor={{ fill: "rgba(0,0,0,0.1)" }}
                content={<ChartTooltipContent />}
              /> */}
        {/* <Bar
                dataKey="Investimento Total"
                fill="var(--color-desktop)"
                radius={8}
              >
                <LabelList
                  position="top"
                  offset={8}
                  className="fill-foreground"
                  fontSize={12}
                />
              </Bar> */}
        {/* </BarChart>
          </ResponsiveContainer>
        </ChartContainer> */}
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center pt-5 gap-2 font-medium leading-none">
          Gráfico estatístico do total de lucros na Judy Farma
          <TrendingUp className="h-4 w-4" />
        </div>
      </CardFooter>
    </Card>
  );
}
