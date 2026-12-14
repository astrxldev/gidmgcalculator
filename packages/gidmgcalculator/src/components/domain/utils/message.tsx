import { toast } from "sonner";
export const message = {
  info: (content: string | React.JSX.Element) => toast.info(content),
  error: (content: string | React.JSX.Element) => toast.error(content),
};
