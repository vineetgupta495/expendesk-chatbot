import { httpService } from "../../services/httpService";
import { getNotifications } from "../../constant";

const GetNotification = (roleId: number, employeeId: number) => {
  return httpService.get(getNotifications(roleId, employeeId));
};

export { GetNotification };