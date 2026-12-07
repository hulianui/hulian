"use client";
import { Breadcrumb, Button, PageHeader, Tag, toast } from "@hulianui/ui";
import { Download, Plus } from "lucide-react";
const breadcrumbs = [
    { label: "Workspace", href: "#" },
    { label: "Customer management", href: "#" },
    { label: "Customer list" },
];
export function PageHeaderBlock() {
    return (<div className="mx-auto w-full max-w-7xl">
      <PageHeader breadcrumb={<Breadcrumb items={breadcrumbs}/>} title="Customer list" subTitle="Manage customer profiles, pipeline progress, and closed deals in one place." tags={<Tag tone="brand" variant="soft" size="sm" dot>
            In follow-up · 24
          </Tag>} extra={<>
            <Button type="button" variant="outline" size="sm" onClick={() => toast({ title: "Exporting customer list (demo)", tone: "info" })}>
              <Download className="size-4" aria-hidden/>
              Export
            </Button>
            <Button type="button" size="sm" onClick={() => toast({ title: "Opening new customer form (demo)", tone: "info" })}>
              <Plus className="size-4" aria-hidden/>
              Create new customer
            </Button>
          </>}/>
    </div>);
}
