import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
	Alert,
	Badge,
	Button,
	Checkbox,
	type CheckboxStatus,
	RadioButtonGroup,
	Select,
	StepIndicator,
	Switch,
	TextInput,
} from "../components";

const meta = {
	title: "대표 화면/개요",
	parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const 신청서: Story = {
	render: function ShowcaseStory() {
		const [name, setName] = useState("홍길동");
		const [region, setRegion] = useState("seoul");
		const [method, setMethod] = useState("online");
		const [notify, setNotify] = useState(true);
		const [terms, setTerms] = useState<CheckboxStatus>("on");

		return (
			<div className="showcase">
				<StepIndicator
					steps={[
						{ description: "약관 동의" },
						{ description: "정보 입력" },
						{ description: "확인" },
						{ description: "완료" },
					]}
					currentStepIndex={1}
				/>
				<div className="showcaseColumns">
					<div className="stack">
						<TextInput
							id="showcase-name"
							title="이름"
							isRequired
							value={name}
							setValue={setName}
						/>
						<Select
							id="showcase-region"
							label="거주 지역"
							options={[
								{ value: "seoul", label: "서울특별시" },
								{ value: "busan", label: "부산광역시" },
							]}
							value={region}
							onChange={(next) => setRegion(next as string)}
						/>
						<RadioButtonGroup
							name="showcase-method"
							options={[
								{ value: "online", label: "온라인 신청" },
								{ value: "visit", label: "방문 신청" },
							]}
							selectedValue={method}
							onChange={(next) => setMethod(String(next))}
							direction="horizontal"
						/>
					</div>
					<div className="stack">
						<div className="row">
							<Badge label="접수 중" variant="success" />
							<Badge label="마감 임박" variant="warning" />
							<Badge label="신규" variant="information" />
						</div>
						<Alert
							variant="information"
							title="신청 기간은 12월 31일까지입니다"
							description="기간이 지나면 다음 회차에 신청할 수 있습니다."
						/>
						<Switch
							label="알림 받기"
							labelPosition="right"
							status={notify}
							onChange={setNotify}
						/>
						<Checkbox
							id="showcase-terms"
							label="이용약관에 동의합니다"
							status={terms}
							onChange={setTerms}
						/>
						<div className="row">
							<Button width="auto">신청하기</Button>
							<Button width="auto" variant="secondary">
								임시 저장
							</Button>
							<Button width="auto" variant="outline">
								취소
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	},
};
