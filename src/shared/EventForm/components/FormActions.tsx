import { Button } from "antd";

type FormActionsProps = {
	isLoading: boolean;
	onCancel: () => void;
	primaryLabel: string;
};

const FormActions = ({ isLoading, onCancel, primaryLabel }: FormActionsProps) => (
	<div className="mt-8 flex justify-end space-x-4">
		<Button size="large" onClick={onCancel}>
			Отмена
		</Button>
		<Button type="primary" htmlType="submit" size="large" loading={isLoading}>
			{primaryLabel}
		</Button>
	</div>
);

export default FormActions;















